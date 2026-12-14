import { useState } from 'react'
import { Flag, StickyNote } from 'lucide-react'
import { Button, Modal, Textarea } from '../common'

/**
 * Modal for adding an internal admin observation note or flagging/unflagging a request.
 */
export default function RequestNoteFlagModal({
  request,
  mode,
  isOpen,
  onClose,
  onSubmitNote,
  onSubmitFlag,
}) {
  const [text, setText] = useState(
    mode === 'flag' && request?.flagged ? request.flagReason || '' : '',
  )
  const [error, setError] = useState('')

  if (!request || !mode) return null

  const isFlagMode = mode === 'flag'
  const isClearingFlag = isFlagMode && request.flagged

  const handleSubmit = (event) => {
    event.preventDefault()
    const trimmed = text.trim()

    if (!isClearingFlag && !trimmed) {
      setError(
        isFlagMode
          ? 'Please enter a brief reason for flagging this request.'
          : 'Please enter an administrative note before saving.',
      )
      return
    }

    if (isFlagMode) {
      onSubmitFlag?.(request, trimmed)
    } else {
      onSubmitNote?.(request, trimmed)
    }
    setText('')
    setError('')
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        isFlagMode
          ? isClearingFlag
            ? `Clear Flag · ${request.id}`
            : `Flag Request · ${request.id}`
          : `Add Admin Note · ${request.id}`
      }
      description="Demo monitoring action — donor allocation control and reservations are not modified."
      size="sm"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            form="admin-request-action-form"
            variant={isFlagMode && !isClearingFlag ? 'danger' : 'primary'}
          >
            {isFlagMode
              ? isClearingFlag
                ? 'Clear Flag (Demo)'
                : 'Confirm Flag (Demo)'
              : 'Save Note (Demo)'}
          </Button>
        </>
      }
    >
      <form
        id="admin-request-action-form"
        onSubmit={handleSubmit}
        noValidate
        className="space-y-4"
      >
        <div className="flex items-start gap-2.5 rounded-2xl border border-brand-border bg-brand-cream/60 p-3.5 text-xs text-brand-text">
          {isFlagMode ? (
            <Flag className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
          ) : (
            <StickyNote className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
          )}
          <div>
            <p className="font-bold">{request.donation.title}</p>
            <p className="text-brand-muted">
              Receiver: {request.receiverOrg.name}
            </p>
          </div>
        </div>

        {isClearingFlag ? (
          <p className="text-xs text-brand-muted sm:text-sm">
            Clearing this flag marks the request as reviewed in local demo state.
          </p>
        ) : (
          <Textarea
            label={isFlagMode ? 'Reason for Flagging' : 'Internal Admin Note'}
            required
            rows={3}
            placeholder={
              isFlagMode
                ? 'e.g. Unusual requested quantity relative to organization capacity...'
                : 'Record an internal observation or follow-up check...'
            }
            value={text}
            onChange={(event) => {
              setText(event.target.value)
              if (error) setError('')
            }}
            error={error}
          />
        )}
      </form>
    </Modal>
  )
}
