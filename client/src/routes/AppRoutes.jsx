import { Route, Routes } from 'react-router-dom'
import { SavedDonationsProvider } from '../context'
import DashboardLayout from '../layouts/DashboardLayout.jsx'
import PublicLayout from '../layouts/PublicLayout.jsx'
import AdminDashboardPage from '../pages/admin/AdminDashboardPage.jsx'
import AdminNotificationsPage from '../pages/admin/AdminNotificationsPage.jsx'
import AdminSettingsPage from '../pages/admin/AdminSettingsPage.jsx'
import OrganizationManagementPage from '../pages/admin/OrganizationManagementPage.jsx'
import PickupMonitoringPage from '../pages/admin/PickupMonitoringPage.jsx'
import ReportsAnalyticsPage from '../pages/admin/ReportsAnalyticsPage.jsx'
import RequestManagementPage from '../pages/admin/RequestManagementPage.jsx'
import UserManagementPage from '../pages/admin/UserManagementPage.jsx'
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
import FoodRequirementsPage from '../pages/receiver/FoodRequirementsPage.jsx'
import MyRequestsPage from '../pages/receiver/MyRequestsPage.jsx'
import ReceiverDashboardPage from '../pages/receiver/ReceiverDashboardPage.jsx'
import ReceiverNotificationsPage from '../pages/receiver/ReceiverNotificationsPage.jsx'
import ReceiverPickupManagementPage from '../pages/receiver/ReceiverPickupManagementPage.jsx'
import ReceiverProfileSettingsPage from '../pages/receiver/ReceiverProfileSettingsPage.jsx'
import SavedDonationsPage from '../pages/receiver/SavedDonationsPage.jsx'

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
              eyebrow="Community Rescue"
              title="Browse Available Food"
              description="Discover active free surplus food donations near your location."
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
        <Route
          path="*"
          element={
            <RoutePlaceholderPage
              eyebrow="404"
              title="Donor Page Not Found"
              description="The donor workspace page you requested could not be found."
              backTo="/donor/dashboard"
              backLabel="Back to Overview"
              returnButtonLabel="Back to Donor Dashboard"
            />
          }
        />
      </Route>

      {/* Receiver Dashboard Layout & Routes */}
      <Route
        path="/receiver"
        element={
          <SavedDonationsProvider>
            <DashboardLayout
              role="receiver"
              headerTitle="Welcome back!"
              headerSubtitle="Discover nearby free food donations and coordinate pickups"
              searchPlaceholder="Search your requests & pickups..."
            />
          </SavedDonationsProvider>
        }
      >
        <Route index element={<ReceiverDashboardPage />} />
        <Route path="dashboard" element={<ReceiverDashboardPage />} />
        <Route path="discover" element={<FindFoodPage />} />
        <Route path="requests" element={<MyRequestsPage />} />
        <Route path="saved" element={<SavedDonationsPage />} />
        <Route path="pickups" element={<ReceiverPickupManagementPage />} />
        <Route path="requirements" element={<FoodRequirementsPage />} />
        <Route path="notifications" element={<ReceiverNotificationsPage />} />
        <Route path="profile" element={<ReceiverProfileSettingsPage />} />
        <Route path="settings" element={<ReceiverProfileSettingsPage />} />
        <Route
          path="*"
          element={
            <RoutePlaceholderPage
              eyebrow="404"
              title="Receiver Page Not Found"
              description="The receiver workspace page you requested could not be found."
              backTo="/receiver/dashboard"
              backLabel="Back to Overview"
              returnButtonLabel="Back to Receiver Dashboard"
            />
          }
        />
      </Route>

      {/* Admin Dashboard Layout & Routes */}
      <Route
        path="/admin"
        element={
          <DashboardLayout
            role="admin"
            headerTitle="Admin Dashboard"
            headerSubtitle="Monitor food rescue activities and community operations (Demo Layout)"
            searchPlaceholder="Search users, organizations, donations..."
          />
        }
      >
        <Route index element={<AdminDashboardPage />} />
        <Route path="dashboard" element={<AdminDashboardPage />} />
        <Route path="users" element={<UserManagementPage />} />
        <Route path="organizations" element={<OrganizationManagementPage />} />
        <Route
          path="donations"
          element={
            <RoutePlaceholderPage
              eyebrow="Admin Workspace"
              title="Donation Management"
              description="Inspect surplus food listings, availability windows, and safety deadlines."
              backTo="/admin/dashboard"
              backLabel="Back to Admin Overview"
              returnButtonLabel="Back to Admin Dashboard"
            />
          }
        />
        <Route path="requests" element={<RequestManagementPage />} />
        <Route path="pickups" element={<PickupMonitoringPage />} />
        <Route path="analytics" element={<ReportsAnalyticsPage />} />
        <Route path="notifications" element={<AdminNotificationsPage />} />
        <Route path="profile" element={<AdminSettingsPage />} />
        <Route path="settings" element={<AdminSettingsPage />} />
        <Route
          path="*"
          element={
            <RoutePlaceholderPage
              eyebrow="404"
              title="Admin Page Not Found"
              description="The admin workspace page you requested could not be found."
              backTo="/admin/dashboard"
              backLabel="Back to Admin Overview"
              returnButtonLabel="Back to Admin Dashboard"
            />
          }
        />
      </Route>
    </Routes>
  )
}
