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
          path="/how-it-works"
          element={
            <RoutePlaceholderPage
              title="How ShareBite Works"
              description="Step-by-step details on publishing surplus food, priority matching, and handover confirmation."
            />
          }
        />
        <Route
          path="/login"
          element={
            <RoutePlaceholderPage
              eyebrow="Account Access"
              title="Login to ShareBite"
              description="Sign in as a Donor, Receiver Organization, or Administrator."
            />
          }
        />
        <Route
          path="/register"
          element={
            <RoutePlaceholderPage
              eyebrow="Join ShareBite"
              title="Create Your ShareBite Account"
              description="Register as a food donor or receiver organization to start rescuing food."
            />
          }
        />
        <Route
          path="/donor/donate"
          element={
            <RoutePlaceholderPage
              eyebrow="Food Donor Flow"
              title="Donate Surplus Food"
              description="Publish food availability, portions, photos, pickup window, and transport options."
            />
          }
        />
        <Route
          path="/receiver/discover"
          element={
            <RoutePlaceholderPage
              eyebrow="Receiver Discovery"
              title="Find Nearby Food Donations"
              description="Discover active food donations matching your location and requirements."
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
