import { NotificationsCentre } from '../../components/common'

/**
 * FoodCircle Donor Notifications centre inside the Donor Dashboard Layout.
 */
export default function DonorNotificationsPage() {
  return (
    <NotificationsCentre
      role="donor"
      eyebrow="Donor Activity"
      title="Notifications"
      subtitle="Stay updated on your donations, requests, and food handovers."
      backTo="/donor/dashboard"
    />
  )
}
