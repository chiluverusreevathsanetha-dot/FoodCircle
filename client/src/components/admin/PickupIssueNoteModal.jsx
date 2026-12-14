import { useState } from 'react'
import { StickyNote } from 'lucide-react'
import { Button, Modal, Textarea } from '../common'

/**
 * Modal for adding an internal monitoring or escalation note to a sample pickup record.
 */
export default function PickupIssueNoteModal({
  pickup,
  isOpen,
  onClose,
  onSaveNote,
}) {
  const [noteText, setNoteText] = useState('')
  const [error, setError] = useState('')

  if (!pickup) return null

  const handleSubmit = (event) => {
    event.preventDefault()
    const trimmed = noteText.trim()
    if (!trimmed) {
      setError('Please enter a monitoring note before saving.')
      return
    }
    onSaveNote?.(pickup, trimmed)
    setNoteText('')
    setError('')
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Add Monitoring Note · ${pickup.id}`}
      description="Demo monitoring note — does not change donor transport settings or confirm physical handover."
      size="sm"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="pickup-monitor-note-form" variant="primary">
            Save Note (Demo)
          </Button>
        </>
      }
    >
      <form
        id="pickup-monitor-note-form"
        onSubmit={handleSubmit}
        noValidate
        className="space-y-4"
      >
        <div className="flex items-start gap-2.5 rounded-2xl border border-brand-border bg-brand-cream/60 p-3.5 text-xs text-brand-text">
          <StickyNote className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
          <div>
            <p className="font-bold">{pickup.donationName}</p>
            <p className="text-brand-muted">
              {pickup.donorName} → {pickup.receiverName}
            </p>
          </div>
        </div>

        <Textarea
          label="Monitoring / Follow-up Note"
          required
          rows={3}
          placeholder="Record an ETA check, delay follow-up, or dispute review note..."
          value={noteText}
          onChange={(event) => {
            setNoteText(event.target.value)
            if (error) setError('')
          }}
          error={error}
        />
      </form>
    </Modal>
  )
}
