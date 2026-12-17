import { useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft, Compass } from 'lucide-react'
import { Button, EmptyState, PageHeading } from '../../components/common'

/**
 * Clean 404 Not Found recovery view used for unmatched public and role workspace routes.
 */
export default function RoutePlaceholderPage({
  title = 'Page Not Found',
  description = 'The page you requested could not be found or may have moved.',
  eyebrow = '404',
  backTo = '/',
  backLabel = 'Back to Home',
  returnButtonLabel = 'Return to Homepage',
}) {
  const navigate = useNavigate()
  const location = useLocation()

  return (
    <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14 space-y-8">
      <PageHeading
        eyebrow={eyebrow}
        title={title}
        subtitle={description}
        onBack={() => navigate(backTo)}
        backLabel={backLabel}
      />

      <EmptyState
        icon={<Compass className="h-7 w-7 text-brand-primary" aria-hidden="true" />}
        title={`No page found at "${location.pathname}"`}
        description="Use the navigation menu or return to a verified section of FoodCircle."
        action={
          <Button
            variant="primary"
            leftIcon={<ArrowLeft className="h-4 w-4" />}
            onClick={() => navigate(backTo)}
          >
            {returnButtonLabel}
          </Button>
        }
      />
    </section>
  )
}
