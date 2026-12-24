const assert = require('node:assert/strict')
const test = require('node:test')

const {
  REQUIRED_PRODUCTION_DB_NAME,
  resolveDatabaseName,
  connectDatabase,
} = require('../config/db')
const serverModule = require('../server')

function withEnv(overrides, fn) {
  const previous = {}
  for (const key of Object.keys(overrides)) {
    previous[key] = process.env[key]
    if (overrides[key] === undefined) {
      delete process.env[key]
    } else {
      process.env[key] = overrides[key]
    }
  }

  return Promise.resolve()
    .then(fn)
    .finally(() => {
      for (const key of Object.keys(overrides)) {
        if (previous[key] === undefined) {
          delete process.env[key]
        } else {
          process.env[key] = previous[key]
        }
      }
    })
}

function createMockMongoose(connectedDbName = REQUIRED_PRODUCTION_DB_NAME) {
  const calls = []
  let disconnectCalls = 0

  return {
    calls,
    get disconnectCalls() {
      return disconnectCalls
    },
    connection: {
      on() {},
    },
    async connect(uri, options) {
      calls.push({ uri, options })
      return {
        connection: {
          host: 'cluster0.example.mongodb.net',
          name: options.dbName || connectedDbName,
        },
      }
    },
    async disconnect() {
      disconnectCalls += 1
    },
  }
}

test('resolveDatabaseName rejects missing or blank MONGODB_DB_NAME in production', async () => {
  await withEnv(
    { NODE_ENV: 'production', MONGODB_DB_NAME: undefined },
    () => {
      assert.throws(
        () => resolveDatabaseName(),
        /Missing MONGODB_DB_NAME in production/,
      )
    },
  )

  await withEnv(
    { NODE_ENV: 'production', MONGODB_DB_NAME: '   ' },
    () => {
      assert.throws(
        () => resolveDatabaseName(),
        /Missing MONGODB_DB_NAME in production/,
      )
    },
  )
})

test('resolveDatabaseName rejects "test", "sharebite", and other incorrect names in production', async () => {
  const disallowedNames = [
    'test',
    'sharebite',
    'foodcircle',
    'foodcircle_staging',
    'FOODCIRCLE_PRODUCTION',
  ]

  for (const candidate of disallowedNames) {
    await withEnv(
      { NODE_ENV: 'production', MONGODB_DB_NAME: candidate },
      () => {
        assert.throws(
          () => resolveDatabaseName(),
          new RegExp(`Invalid MONGODB_DB_NAME "${candidate}" in production`),
        )
      },
    )
  }
})

test('resolveDatabaseName accepts foodcircle_production in production', async () => {
  await withEnv(
    { NODE_ENV: 'production', MONGODB_DB_NAME: ' foodcircle_production ' },
    () => {
      assert.equal(resolveDatabaseName(), 'foodcircle_production')
    },
  )
})

test('resolveDatabaseName preserves development database behavior', async () => {
  await withEnv(
    { NODE_ENV: 'development', MONGODB_DB_NAME: undefined },
    () => {
      assert.equal(resolveDatabaseName(), undefined)
    },
  )

  await withEnv(
    { NODE_ENV: 'development', MONGODB_DB_NAME: 'foodcircle_dev' },
    () => {
      assert.equal(resolveDatabaseName(), 'foodcircle_dev')
    },
  )
})

test('connectDatabase blocks connection attempt when production MONGODB_DB_NAME is missing or invalid', async () => {
  const invalidValues = [undefined, '', 'test', 'sharebite', 'foodcircle']

  for (const candidate of invalidValues) {
    const mockMongoose = createMockMongoose()
    await withEnv(
      {
        NODE_ENV: 'production',
        MONGODB_URI: 'mongodb+srv://user:pass@cluster.mongodb.net/?retryWrites=true',
        MONGODB_DB_NAME: candidate,
      },
      async () => {
        await assert.rejects(
          () => connectDatabase({ mongooseClient: mockMongoose }),
          /MONGODB_DB_NAME/,
        )
        assert.equal(mockMongoose.calls.length, 0)
      },
    )
  }
})

test('connectDatabase passes validated dbName through Mongoose options without altering MONGODB_URI in production', async () => {
  const mockMongoose = createMockMongoose()
  const workingUri =
    'mongodb+srv://user:pass@cluster.mongodb.net/sharebite?retryWrites=true&w=majority'

  await withEnv(
    {
      NODE_ENV: 'production',
      MONGODB_URI: workingUri,
      MONGODB_DB_NAME: 'foodcircle_production',
    },
    async () => {
      const conn = await connectDatabase({ mongooseClient: mockMongoose })
      assert.equal(mockMongoose.calls.length, 1)
      assert.equal(mockMongoose.calls[0].uri, workingUri)
      assert.equal(mockMongoose.calls[0].options.dbName, 'foodcircle_production')
      assert.equal(mockMongoose.calls[0].options.serverSelectionTimeoutMS, 10000)
      assert.equal(conn.connection.name, 'foodcircle_production')
    },
  )
})

test('connectDatabase disconnects and throws if production connection reports unexpected database name', async () => {
  const mockMongoose = {
    disconnectCalls: 0,
    connection: { on() {} },
    async connect() {
      return {
        connection: {
          host: 'cluster0.example.mongodb.net',
          name: 'sharebite',
        },
      }
    },
    async disconnect() {
      this.disconnectCalls += 1
    },
  }

  await withEnv(
    {
      NODE_ENV: 'production',
      MONGODB_URI: 'mongodb+srv://user:pass@cluster.mongodb.net/?retryWrites=true',
      MONGODB_DB_NAME: 'foodcircle_production',
    },
    async () => {
      await assert.rejects(
        () => connectDatabase({ mongooseClient: mockMongoose }),
        /unexpected MongoDB database "sharebite" in production/,
      )
      assert.equal(mockMongoose.disconnectCalls, 1)
    },
  )
})

test('connectDatabase omits dbName in development when MONGODB_DB_NAME is unset', async () => {
  const mockMongoose = createMockMongoose('foodcircle')
  const devUri = 'mongodb://127.0.0.1:27017/foodcircle'

  await withEnv(
    {
      NODE_ENV: 'development',
      MONGODB_URI: devUri,
      MONGODB_DB_NAME: undefined,
    },
    async () => {
      const conn = await connectDatabase({ mongooseClient: mockMongoose })
      assert.equal(mockMongoose.calls.length, 1)
      assert.equal(mockMongoose.calls[0].uri, devUri)
      assert.equal('dbName' in mockMongoose.calls[0].options, false)
      assert.equal(conn.connection.name, 'foodcircle')
    },
  )
})

test('config/db and server exports remain compatible', () => {
  assert.equal(REQUIRED_PRODUCTION_DB_NAME, 'foodcircle_production')
  assert.equal(typeof connectDatabase, 'function')
  assert.equal(typeof resolveDatabaseName, 'function')
  assert.equal(typeof serverModule.app, 'function')
  assert.equal(typeof serverModule.startServer, 'function')
  assert.equal(typeof serverModule.resolveTrustProxySetting, 'function')
})
