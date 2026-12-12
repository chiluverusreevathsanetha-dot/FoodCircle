import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { PublicFooter, PublicNavbar } from '../components/layout'

/**
 * Shared public page shell supporting route navigation and hash section scrolling.
 */
export default function PublicLayout() {
  const navigate = useNavigate()
  const location = useLocation()

  const handleNavigate = (path) => {
    if (path.startsWith('/#')) {
      const hashId = path.slice(2)
      if (location.pathname !== '/') {
        navigate('/')
        window.setTimeout(() => {
          document.getElementById(hashId)?.scrollIntoView({ behavior: 'smooth' })
        }, 80)
      } else {
        document.getElementById(hashId)?.scrollIntoView({ behavior: 'smooth' })
      }
      return
    }

    navigate(path)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-brand-text">
      <PublicNavbar currentPath={location.pathname} onNavigate={handleNavigate} />
      <main className="flex-1 overflow-x-clip">
        <Outlet />
      </main>
      <PublicFooter onNavigate={handleNavigate} />
    </div>
  )
}
