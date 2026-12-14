import { useCallback, useMemo, useState } from 'react'
import { SavedDonationsContext } from './savedDonationsContext.js'

const INITIAL_DEMO_SAVED_IDS = ['find-501', 'find-507']

/**
 * Local demo state provider keeping saved food donations synchronized across receiver pages.
 */
export default function SavedDonationsProvider({ children }) {
  const [savedIds, setSavedIds] = useState(INITIAL_DEMO_SAVED_IDS)

  const toggleSaveDonation = useCallback(
    (donationId) => {
      const willAdd = !savedIds.includes(donationId)
      setSavedIds((prev) =>
        prev.includes(donationId)
          ? prev.filter((id) => id !== donationId)
          : [...prev, donationId],
      )
      return willAdd
    },
    [savedIds],
  )

  const removeSavedDonation = useCallback((donationId) => {
    setSavedIds((prev) => prev.filter((id) => id !== donationId))
  }, [])

  const value = useMemo(
    () => ({
      savedIds,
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
