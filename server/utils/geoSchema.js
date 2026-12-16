const mongoose = require('mongoose')

/**
 * Reusable GeoJSON Point subschema ([longitude, latitude]) for 2dsphere geospatial matching.
 */
const locationSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point',
      required: true,
    },
    coordinates: {
      type: [Number],
      required: [
        true,
        'Coordinates [longitude, latitude] are required when location is provided.',
      ],
      validate: {
        validator(coords) {
          if (!Array.isArray(coords) || coords.length !== 2) return false
          const [longitude, latitude] = coords
          return (
            Number.isFinite(longitude) &&
            Number.isFinite(latitude) &&
            longitude >= -180 &&
            longitude <= 180 &&
            latitude >= -90 &&
            latitude <= 90
          )
        },
        message:
          'Location coordinates must be a [longitude, latitude] pair within valid geographic bounds.',
      },
    },
  },
  { _id: false },
)

module.exports = {
  locationSchema,
}
