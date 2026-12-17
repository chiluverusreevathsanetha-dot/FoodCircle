import { useNavigate } from 'react-router-dom'
import { Bookmark, Info, Search } from 'lucide-react'
import {
  Button,
  Card,
  EmptyState,
  PageHeading,
} from '../../components/common'
import { useSavedDonations } from '../../context'

/**
 * FoodCircle Receiver Saved Donations page.
 * Reflects current backend capability honestly without localStorage or fake demo persistence.
 */
export default function SavedDonationsPage() {
  const navigate = useNavigate()
  const { supportMessage } = useSavedDonations()

  return (
    <div className="space-y-6 pb-10">
      <PageHeading
        eyebrow="Receiver Bookmarks"
        title="Saved Donations"
        subtitle="Keep track of nearby food donations you'd like to explore."
        onBack={() => navigate('/receiver/dashboard')}
        backLabel="Back to Overview"
        actions={
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<Search className="h-4 w-4" />}
            onClick={() => navigate('/receiver/discover')}
          >
            Find Food Near You
          </Button>
        }
      />

      <Card className="border-amber-200 bg-brand-yellow/40">
        <div className="flex items-start gap-3 text-xs leading-6 text-brand-forest sm:text-sm">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" aria-hidden="true" />
          <div className="space-y-1">
            <p className="font-bold">Saved Donations Backend API Pending</p>
            <p className="text-brand-muted">
              {supportMessage} To protect accuracy around live donation expiry and quantities, demo bookmarks and browser-only storage have been removed.
            </p>
          </div>
        </div>
      </Card>

      <EmptyState
        icon={<Bookmark className="h-7 w-7 text-brand-primary" aria-hidden="true" />}
        title="No saved donations stored on server"
        description="Explore live nearby donations on Find Food Near You, matched to your organization’s active Food Requirements."
        action={
          <Button
            variant="primary"
            size="sm"
            leftIcon={<Search className="h-4 w-4" />}
            onClick={() => navigate('/receiver/discover')}
          >
            Browse Nearby Food
          </Button>
        }
      />
    </div>
  )
}
