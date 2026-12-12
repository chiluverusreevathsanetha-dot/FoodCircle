import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { PublicFooter, PublicNavbar } from '../components/layout'

/**
 * Shared public page shell wrapping PublicNavbar, routed content, and PublicFooter.
 */
export default function PublicLayout() {
  const navigate = useNavigate()
  const location = useLocation()

  const handleNavigate = (path) => {
    navigate(path)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-brand-text">
      <PublicNavbar currentPath={location.pathname} onNavigate={handleNavigate} />
      <main className="flex-1">
        <Outlet />
      </main>
      <PublicFooter onNavigate={handleNavigate} />
    </div>
  )
}
