/**
 * Requests the user's current browser coordinates only when explicitly initiated.
 * Classifies unsupported, permission-denied, unavailable, and timeout outcomes cleanly.
 */
export function requestBrowserCoordinates(options = {}) {
  return new Promise((resolve) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      resolve({
        status: 'unsupported',
        coords: null,
        message:
          'Geolocation is not supported by your browser. Ensure your organization profile has saved coordinates or try a modern browser.',
      })
      return
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          status: 'ok',
          coords: {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          },
          message: '',
        })
      },
      (error) => {
        if (error?.code === 1) {
          resolve({
            status: 'denied',
            coords: null,
            message:
              'Location permission was denied. Allow browser location access in your site settings and try again.',
          })
          return
        }
        if (error?.code === 3) {
          resolve({
            status: 'timeout',
            coords: null,
            message:
              'Location lookup timed out. Check your signal and try sharing your location again.',
          })
          return
        }
        resolve({
          status: 'unavailable',
          coords: null,
          message:
            'Your current location could not be determined right now. Please retry or check device location services.',
        })
      },
      {
        enableHighAccuracy: false,
        timeout: 10000,
        maximumAge: 120000,
        ...options,
      },
    )
  })
}
