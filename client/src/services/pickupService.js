const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'

/**
 * Backend-ready helper to update a pickup status or confirm handover.
 */
export async function updateDonorPickupStatus(pickupId, payload) {
  const response = await fetch(`${API_BASE_URL}/donor/pickups/${pickupId}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',
    body: JSON.stringify(payload),
  })

  let data = null
  try {
    data = await response.json()
  } catch {
    data = null
  }

  if (!response.ok) {
    throw new Error(
      data?.message || `Pickup update failed (status ${response.status}).`,
    )
  }

  return data
}
