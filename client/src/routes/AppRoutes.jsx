import { Route, Routes } from 'react-router-dom'
import DashboardLayout from '../layouts/DashboardLayout.jsx'
import PublicLayout from '../layouts/PublicLayout.jsx'
import ForgotPasswordPage from '../pages/auth/ForgotPasswordPage.jsx'
import LoginPage from '../pages/auth/LoginPage.jsx'
import ResetPasswordPage from '../pages/auth/ResetPasswordPage.jsx'
import VerifyEmailPage from '../pages/auth/VerifyEmailPage.jsx'
import CreateDonationPage from '../pages/donor/CreateDonationPage.jsx'
import DonorDashboardPage from '../pages/donor/DonorDashboardPage.jsx'
import DonorNotificationsPage from '../pages/donor/DonorNotificationsPage.jsx'
import DonorPickupManagementPage from '../pages/donor/DonorPickupManagementPage.jsx'
import DonorProfileSettingsPage from '../pages/donor/DonorProfileSettingsPage.jsx'
import IncomingRequestsPage from '../pages/donor/IncomingRequestsPage.jsx'
import MyDonationsPage from '../pages/donor/MyDonationsPage.jsx'
import AboutPage from '../pages/public/AboutPage.jsx'
import HomePage from '../pages/public/HomePage.jsx'
import RoutePlaceholderPage from '../pages/public/RoutePlaceholderPage.jsx'
import FindFoodPage from '../pages/receiver/FindFoodPage.jsx'
import ReceiverDashboardPage from '../pages/receiver/ReceiverDashboardPage.jsx'

/**
 * Central application route definitions.
 */
export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route
          path="/browse"
          element={
            <RoutePlaceholderPage
              eyebrow="Marketplace"
              title="Browse Available Food"
              description="Discover active surplus food listings near your location."
            />
          }
        />
        <Route
          path="/donations/:id"
          element={
            <RoutePlaceholderPage
              eyebrow="Listing Details"
              title="Food Donation Details"
              description="View portion availability, pickup window, and reservation options for this listing."
            />
          }
        />
        <Route
          path="/how-it-works"
          element={
            <RoutePlaceholderPage
              title="How ShareBite Works"
              description="List surplus food, connect with nearby receivers, and complete the handover."
            />
          }
        />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
        <Route path="/verify-email" element={<VerifyEmailPage />} />
        <Route
          path="/register"
          element={
            <RoutePlaceholderPage
              eyebrow="Join ShareBite"
              title="Create Your ShareBite Account"
              description="Sign up as a food donor or community receiver."
            />
          }
        />
        <Route
          path="/contact"
          element={
            <RoutePlaceholderPage
              eyebrow="Support"
              title="Contact ShareBite"
              description="Official contact details will be published here once finalized."
            />
          }
        />
        <Route
          path="/privacy"
          element={
            <RoutePlaceholderPage
              eyebrow="Legal"
              title="Privacy Policy"
              description="How ShareBite handles account and location information."
            />
          }
        />
        <Route
          path="/terms"
          element={
            <RoutePlaceholderPage
              eyebrow="Legal"
              title="Terms of Service"
              description="Community guidelines and terms for using ShareBite."
            />
          }
        />
        <Route
          path="*"
          element={
            <RoutePlaceholderPage
              eyebrow="404"
              title="Page Not Found"
              description="The page you requested could not be found."
            />
          }
        />
      </Route>

      {/* Donor Dashboard Layout & Routes */}
      <Route
        path="/donor"
        element={
          <DashboardLayout
            role="donor"
            headerTitle="Welcome back, Donor!"
            headerSubtitle="Manage your food donations, requests, and pickups"
          />
        }
      >
        <Route index element={<DonorDashboardPage />} />
        <Route path="dashboard" element={<DonorDashboardPage />} />
        <Route path="donate" element={<CreateDonationPage />} />
        <Route path="donations" element={<MyDonationsPage />} />
        <Route path="requests" element={<IncomingRequestsPage />} />
        <Route path="pickups" element={<DonorPickupManagementPage />} />
        <Route path="notifications" element={<DonorNotificationsPage />} />
        <Route path="profile" element={<DonorProfileSettingsPage />} />
        <Route path="settings" element={<DonorProfileSettingsPage />} />
      </Route>

      {/* Receiver Dashboard Layout & Routes */}
      <Route
        path="/receiver"
        element={
          <DashboardLayout
            role="receiver"
            headerTitle="Welcome back!"
            headerSubtitle="Discover nearby free food donations and coordinate pickups"
            searchPlaceholder="Search nearby food donations..."
          />
        }
      >
        <Route index element={<ReceiverDashboardPage />} />
        <Route path="dashboard" element={<ReceiverDashboardPage />} />
        <Route path="discover" element={<FindFoodPage />} />
        <Route
          path="requests"
          element={
            <RoutePlaceholderPage
              eyebrow="Receiver Workspace"
              title="My Requests"
              description="Track your active and past food donation requests."
              backTo="/receiver/dashboard"
              backLabel="Back to Overview"
              returnButtonLabel="Back to Receiver Overview"
            />
          }
        />
        <Route
          path="saved"
          element={
            <RoutePlaceholderPage
              eyebrow="Receiver Workspace"
              title="Saved Donations"
              description="Revisit food donation listings you saved for upcoming community meals."
              backTo="/receiver/dashboard"
              backLabel="Back to Overview"
              returnButtonLabel="Back to Receiver Overview"
            />
          }
        />
        <Route
          path="pickups"
          element={
            <RoutePlaceholderPage
              eyebrow="Receiver Workspace"
              title="Pickup Management"
              description="Coordinate pickup timings, transport notes, and handover confirmations."
              backTo="/receiver/dashboard"
              backLabel="Back to Overview"
              returnButtonLabel="Back to Receiver Overview"
            />
          }
        />
        <Route
          path="requirements"
          element={
            <RoutePlaceholderPage
              eyebrow="Receiver Workspace"
              title="Food Requirements"
              description="Set preferred food types, portion capacities, and maximum pickup distance."
              backTo="/receiver/dashboard"
              backLabel="Back to Overview"
              returnButtonLabel="Back to Receiver Overview"
            />
          }
        />
        <Route
          path="notifications"
          element={
            <RoutePlaceholderPage
              eyebrow="Receiver Workspace"
              title="Notifications"
              description="Receive alerts for nearby food listings, approvals, and pickup updates."
              backTo="/receiver/dashboard"
              backLabel="Back to Overview"
              returnButtonLabel="Back to Receiver Overview"
            />
          }
        />
        <Route
          path="profile"
          element={
            <RoutePlaceholderPage
              eyebrow="Receiver Workspace"
              title="Organization Profile"
              description="Manage your orphanage, shelter, NGO, or community centre details."
              backTo="/receiver/dashboard"
              backLabel="Back to Overview"
              returnButtonLabel="Back to Receiver Overview"
            />
          }
        />
        <Route
          path="settings"
          element={
            <RoutePlaceholderPage
              eyebrow="Receiver Workspace"
              title="Account Settings"
              description="Manage notification preferences and organization account settings."
              backTo="/receiver/dashboard"
              backLabel="Back to Overview"
              returnButtonLabel="Back to Receiver Overview"
            />
          }
        />
      </Route>
    </Routes>
  )
}
