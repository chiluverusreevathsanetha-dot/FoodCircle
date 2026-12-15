import { ArrowRight } from 'lucide-react'
import { Badge, Button, Card } from '../common'

/**
 * Reusable overview panel card for Admin dashboard lists and future management modules.
 */
export default function AdminOverviewSectionCard({
  title,
  subtitle,
  actionLabel = 'View All',
  onAction,
  badgeLabel = 'Sample Preview',
  children,
}) {
  return (
    <Card
      title={title}
      subtitle={subtitle}
      headerAction={
        <div className="flex flex-wrap items-center gap-2">
          {badgeLabel && (
            <Badge variant="warning" size="sm">
              {badgeLabel}
            </Badge>
          )}
          {onAction && (
            <Button
              variant="outline"
              size="sm"
              rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
              onClick={onAction}
            >
              {actionLabel}
            </Button>
          )}
        </div>
      }
    >
      {children}
    </Card>
  )
}
