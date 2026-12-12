import { Route, Routes } from 'react-router-dom'
import PublicLayout from '../layouts/PublicLayout.jsx'
import AboutPage from '../pages/public/AboutPage.jsx'
import HomePage from '../pages/public/HomePage.jsx'
import RoutePlaceholderPage from '../pages/public/RoutePlaceholderPage.jsx'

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
        <Route
          path="/login"
          element={
            <RoutePlaceholderPage
              eyebrow="Account Access"
              title="Login to ShareBite"
              description="Sign in to manage food donations, reservations, and pickups."
            />
          }
        />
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
          path="/donor/donate"
          element={
            <RoutePlaceholderPage
              eyebrow="Donate Food"
              title="Post Surplus Food"
              description="Share food details, quantities, pickup timing, and location."
            />
          }
        />
        <Route
          path="/receiver/discover"
          element={
            <RoutePlaceholderPage
              eyebrow="Find Food"
              title="Find Nearby Food"
              description="Discover available food donations near your organization."
            />
          }
        />
        <Route
          path="/contact"
          element={
            <RoutePlaceholderPage
              eyebrow="Support"
              title="Contact ShareBite"
              description="Reach our support team at hello@sharebite.org."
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
    </Routes>
  )
}
