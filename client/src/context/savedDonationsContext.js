import { createContext, useContext } from 'react'

export const SavedDonationsContext = createContext(null)

/**
 * Accesses shared receiver saved-donations demo state across Find Food and Saved Donations pages.
 */
export function useSavedDonations() {
  const ctx = useContext(SavedDonationsContext)
  if (!ctx) {
    throw new Error(
      'useSavedDonations must be used within a SavedDonationsProvider.',
    )
  }
  return ctx
}
