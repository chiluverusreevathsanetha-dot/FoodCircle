import { useCallback, useMemo, useState } from 'react'
import { SavedDonationsContext } from './savedDonationsContext.js'

const SAVED_DONATIONS_UNSUPPORTED_MESSAGE =
  'Saved Donations persistence is not available yet because the backend does not provide a saved-donations endpoint.'

/**
 * Provides receiver bookmark context without fake localStorage or demo persistence.
 */
export default function SavedDonationsProvider({ children }) {
  const [savedIds] = useState([])

  const toggleSaveDonation = useCallback(() => false, [])
  const removeSavedDonation = useCallback(() => false, [])

  const value = useMemo(
    () => ({
      savedIds,
      isSupported: false,
      supportMessage: SAVED_DONATIONS_UNSUPPORTED_MESSAGE,
      toggleSaveDonation,
      removeSavedDonation,
    }),
    [savedIds, toggleSaveDonation, removeSavedDonation],
  )

  return (
    <SavedDonationsContext.Provider value={value}>
      {children}
    </SavedDonationsContext.Provider>
  )
}
