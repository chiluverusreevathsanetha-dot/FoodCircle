import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { LoadingSpinner } from '../common'
import { useAuth } from '../../context'

/**
 * Protects dashboard routes by requiring an authenticated, active, verified server session matching allowed roles.
 * Backend authorization remains mandatory on all protected API requests.
 */
export default function ProtectedRoute({
  allowedRoles = [],
  requireApprovedReceiver = true,
}) {
  const location = useLocation()
  const { user, isAuthenticated, isLoading } = useAuth()

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-brand-cream/60">
        <LoadingSpinner size="lg" label="Verifying your session..." />
      </div>
    )
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  if (
    requireApprovedReceiver &&
    user.role === 'receiver' &&
    user.organizationApprovalStatus !== 'approved'
  ) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  if (Array.isArray(allowedRoles) && allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    const fallbackDashboard = ['donor', 'receiver', 'admin'].includes(user.role)
      ? `/${user.role}/dashboard`
      : '/'
    return <Navigate to={fallbackDashboard} replace />
  }

  return <Outlet />
}
