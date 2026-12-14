import { useState } from 'react'
import { AlertTriangle, CheckCircle2, Package, ShieldCheck } from 'lucide-react'
import { Badge, Button, Modal, Select, Textarea } from '../common'
import { PICKUP_ISSUE_TYPE_OPTIONS } from '../../data/receiverPickupsData.js'

const ACTION_TITLES = {
  'confirm-schedule': 'Confirm Pickup Schedule',
  'acknowledge-ready': 'Acknowledge Ready for Pickup',
  'confirm-collection': 'Confirm Food Collection',
  'report-issue': 'Report a Pickup Issue',
}

/**
 * Confirmation modal for receiver pickup actions, physical receipt verification, and issue reporting.
 */
export default function ReceiverPickupActionModal({
  pickup,
  actionType,
  isOpen,
  onClose,
  onConfirm,
  onSwitchToIssue,
}) {
  const [physicalReceiptChecked, setPhysicalReceiptChecked] = useState(false)
  const [issueType, setIssueType] = useState('Pickup delayed')
  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  const [collectionDemoDone, setCollectionDemoDone] = useState(false)
  const [issueDemoDone, setIssueDemoDone] = useState(false)

  if (!pickup || !actionType) return null

  const isCollection = actionType === 'confirm-collection'
  const isIssue = actionType === 'report-issue'
  const isCancelled = pickup.status === 'Cancelled'
  const isCompleted = pickup.status === 'Completed'

  // Guard: never allow cancelled or completed pickups to be marked completed
  const blocked = isCollection && (isCancelled || isCompleted)

  const handleSubmit = (event) => {
    event.preventDefault()

    if (blocked) {
      setError('Cancelled or already completed pickups cannot be marked completed.')
      return
    }

    if (isCollection && !physicalReceiptChecked) {
      setError('Please confirm that your organization physically received the food.')
      return
    }

    if (isIssue && !note.trim()) {
      setError('Please briefly describe the pickup issue.')
      return
    }

    onConfirm(pickup, actionType, {
      issueType: isIssue ? issueType : undefined,
      note: note.trim(),
    })

    if (isCollection) {
      setCollectionDemoDone(true)
    } else if (isIssue) {
      setIssueDemoDone(true)
    } else {
      onClose()
    }
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        collectionDemoDone
          ? 'Collection Confirmed (Demo)'
          : issueDemoDone
            ? 'Issue Report Recorded (Demo)'
            : ACTION_TITLES[actionType] || 'Confirm Action'
      }
      description="Frontend demo interaction — no real food collection or backend update has occurred."
      size="md"
      footer={
        collectionDemoDone || issueDemoDone ? (
          <Button variant="primary" onClick={onClose}>
            Done
          </Button>
        ) : (
          <>
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            {isCollection && onSwitchToIssue && (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setError('')
                  onSwitchToIssue()
                }}
                className="border-red-200 text-red-700 hover:bg-red-50"
              >
                Report Problem Instead
              </Button>
            )}
            <Button
              type="submit"
              form="receiver-pickup-action-form"
              variant={isIssue ? 'danger' : 'primary'}
              disabled={blocked}
            >
              {isCollection
                ? 'Confirm Collection'
                : isIssue
                  ? 'Submit Issue Report'
                  : 'Confirm'}
            </Button>
          </>
        )
      }
    >
      {collectionDemoDone ? (
        <div className="space-y-4 py-2 text-center animate-fade-up">
          <div className="flex justify-center">
            <Badge variant="warning" size="sm">
              Demo Success State
            </Badge>
          </div>
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-sage text-brand-forest">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="space-y-1.5">
            <h3 className="text-lg font-bold text-brand-forest">
              Demo Collection Recorded
            </h3>
            <p className="text-sm leading-6 text-brand-muted">
              <strong>{pickup.donationName}</strong> ({pickup.allocatedQuantity}{' '}
              {pickup.quantityUnit}) was marked <strong>Completed</strong> in this frontend demo. No real food collection occurred on a backend server.
            </p>
          </div>
        </div>
      ) : issueDemoDone ? (
        <div className="space-y-4 py-2 text-center animate-fade-up">
          <div className="flex justify-center">
            <Badge variant="warning" size="sm">
              Demo Issue Recorded
            </Badge>
          </div>
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-yellow text-brand-forest">
            <AlertTriangle className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="space-y-1.5">
            <h3 className="text-lg font-bold text-brand-forest">
              Issue Logged in Demo State
            </h3>
            <p className="text-sm leading-6 text-brand-muted">
              Your report (<strong>{issueType}</strong>) for{' '}
              <strong>{pickup.donationName}</strong> was noted in this frontend preview only.
            </p>
          </div>
        </div>
      ) : (
        <form
          id="receiver-pickup-action-form"
          onSubmit={handleSubmit}
          noValidate
          className="space-y-4"
        >
          <div
            className={`flex items-start gap-3 rounded-2xl border p-3.5 text-xs sm:text-sm ${
              isIssue
                ? 'border-red-200 bg-red-50 text-red-800'
                : 'border-brand-primary/25 bg-brand-sage/60 text-brand-forest'
            }`}
          >
            {isIssue ? (
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" aria-hidden="true" />
            ) : (
              <Package className="mt-0.5 h-5 w-5 shrink-0 text-brand-primary" aria-hidden="true" />
            )}
            <div className="space-y-1">
              <p className="font-semibold">{pickup.donationName}</p>
              <p className="text-xs opacity-90">
                Allocated:{' '}
                <strong>
                  {pickup.allocatedQuantity} {pickup.quantityUnit}
                </strong>{' '}
                · Donor: <strong>{pickup.donorName}</strong>
              </p>
            </div>
          </div>

          {isCollection && !blocked && (
            <label className="flex items-start gap-3 rounded-2xl border border-brand-border bg-brand-cream/70 p-3.5 text-xs sm:text-sm text-brand-text cursor-pointer">
              <input
                type="checkbox"
                checked={physicalReceiptChecked}
                onChange={(event) => {
                  setPhysicalReceiptChecked(event.target.checked)
                  if (error) setError('')
                }}
                className="mt-0.5 h-4 w-4 rounded border-brand-border text-brand-primary focus:ring-brand-secondary accent-[#15803D]"
              />
              <span className="inline-flex items-start gap-1.5">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
                <span>
                  I confirm our organization physically received{' '}
                  <strong>
                    {pickup.allocatedQuantity} {pickup.quantityUnit}
                  </strong>{' '}
                  of <strong>{pickup.donationName}</strong>.
                </span>
              </span>
            </label>
          )}

          {isIssue && (
            <Select
              label="Issue Category"
              value={issueType}
              onChange={(event) => setIssueType(event.target.value)}
              options={PICKUP_ISSUE_TYPE_OPTIONS}
            />
          )}

          <Textarea
            label={isIssue ? 'Describe the Pickup Issue' : 'Collection Note (Optional)'}
            required={isIssue}
            rows={3}
            placeholder={
              isIssue
                ? 'Describe what happened during pickup or handover...'
                : 'Optional note for pickup coordination...'
            }
            value={note}
            onChange={(event) => {
              setNote(event.target.value)
              if (error) setError('')
            }}
          />

          {error && (
            <p className="text-xs font-medium text-red-600" role="alert">
              {error}
            </p>
          )}
        </form>
      )}
    </Modal>
  )
}
