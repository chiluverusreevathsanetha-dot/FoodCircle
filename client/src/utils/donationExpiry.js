const HOUR_MS = 60 * 60 * 1000
const DAY_MS = 24 * HOUR_MS

const UNAVAILABLE_STATUSES = new Set([
  'Expired',
  'Cancelled',
  'Unavailable',
  'Completed',
  'Fully Reserved',
])

/**
 * Safely parses a date/time input into an epoch timestamp in milliseconds.
 * Returns null for missing or invalid date strings to avoid NaN comparisons.
 */
export function parseValidTimestamp(value) {
  if (value === null || value === undefined || value === '') return null
  const timestamp =
    value instanceof Date ? value.getTime() : Date.parse(String(value))
  return Number.isFinite(timestamp) ? timestamp : null
}

/**
 * Formats a Date into a concise local display timestamp (e.g. "Dec 16, 2026 · 12:30 AM").
 */
export function formatDemoDateTimeLabel(date) {
  if (!(date instanceof Date) || !Number.isFinite(date.getTime())) {
    return 'Unknown'
  }
  const datePart = date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
  const timePart = date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  })
  return `${datePart} · ${timePart}`
}

/**
 * Generates a timezone-safe demo Date relative to the current clock, rounded cleanly.
 * Future offsets round upward and past offsets round downward so sign is always preserved.
 */
export function createRelativeDemoDate({
  hoursFromNow = 0,
  daysFromNow = 0,
  minuteStep = 30,
  referenceMs = Date.now(),
} = {}) {
  const offsetMs = daysFromNow * DAY_MS + hoursFromNow * HOUR_MS
  const stepMs = Math.max(1, minuteStep) * 60 * 1000
  const rawMs = referenceMs + offsetMs

  let roundedMs = rawMs
  if (offsetMs > 0) {
    roundedMs = Math.ceil(rawMs / stepMs) * stepMs
    if (roundedMs <= referenceMs) {
      roundedMs = referenceMs + stepMs
    }
  } else if (offsetMs < 0) {
    roundedMs = Math.floor(rawMs / stepMs) * stepMs
    if (roundedMs >= referenceMs) {
      roundedMs = referenceMs - stepMs
    }
  }

  return new Date(roundedMs)
}

/**
 * Returns true if a donation has an expired or unparseable safetyDeadlineIso timestamp.
 * Listings without safetyDeadlineIso rely on their status and isSafeAndActive flag.
 */
export function isSafetyDeadlineExpired(donation, referenceMs = Date.now()) {
  if (!donation || !donation.safetyDeadlineIso) return false
  const deadlineMs = parseValidTimestamp(donation.safetyDeadlineIso)
  if (deadlineMs === null) return true
  return deadlineMs <= referenceMs
}

/**
 * Determines whether a donation must be hidden from discovery or blocked from requests.
 */
export function isDonationUnavailableOrExpired(
  donation,
  referenceMs = Date.now(),
) {
  if (!donation) return true
  if (!donation.isSafeAndActive) return true
  if (typeof donation.availableQuantity === 'number' && donation.availableQuantity <= 0) {
    return true
  }
  if (UNAVAILABLE_STATUSES.has(donation.availabilityStatus)) return true
  return isSafetyDeadlineExpired(donation, referenceMs)
}
