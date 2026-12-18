import { NotificationsCentre } from '../../components/common'

/**
 * FoodCircle Receiver Notifications centre inside the Receiver Dashboard Layout.
 */
export default function ReceiverNotificationsPage() {
  return (
    <NotificationsCentre
      role="receiver"
      eyebrow="Receiver Activity"
      title="Notifications"
      subtitle="Stay informed about your food requests, donations, and upcoming collections."
      backTo="/receiver/dashboard"
    />
  )
}
