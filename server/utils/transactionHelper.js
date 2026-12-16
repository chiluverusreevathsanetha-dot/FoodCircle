const mongoose = require('mongoose')

/**
 * Executes an async database operation inside a MongoDB transaction when supported
 * by the connected topology (such as Atlas replica sets), falling back gracefully on standalone nodes.
 */
async function runWithOptionalTransaction(workFn) {
  const session = await mongoose.startSession()
  try {
    let result
    await session.withTransaction(async () => {
      result = await workFn(session)
    })
    return result
  } catch (error) {
    const isStandaloneTransactionError =
      error?.code === 20 ||
      /Transaction numbers are only allowed on a replica set/i.test(
        error?.message || '',
      )

    if (isStandaloneTransactionError) {
      return workFn(null)
    }

    throw error
  } finally {
    await session.endSession()
  }
}

module.exports = {
  runWithOptionalTransaction,
}
