import { useLocation, useNavigate } from 'react-router-dom'
import { ArrowLeft, Compass } from 'lucide-react'
import { Button, EmptyState, PageHeading } from '../../components/common'

/**
 * Lightweight route destination placeholder until individual feature pages are built.
 */
export default function RoutePlaceholderPage({
  title,
  description,
  eyebrow = 'ShareBite Navigation',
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
        title={`Navigated to ${location.pathname}${location.search}`}
        description="This route is connected and ready for the next implementation step."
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
