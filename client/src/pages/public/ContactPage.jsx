import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CheckCircle2,
  Clock,
  Info,
  Mail,
  MessageSquare,
  Send,
  ShieldCheck,
} from 'lucide-react'
import {
  Badge,
  Button,
  Card,
  Input,
  Select,
  Textarea,
} from '../../components/common'

const TOPIC_OPTIONS = [
  { value: 'Donor Onboarding', label: 'Donor Onboarding & Listings' },
  { value: 'Receiver Verification', label: 'Receiver Organization Approval' },
  { value: 'Food Safety', label: 'Food Safety or Listing Report' },
  { value: 'General Inquiry', label: 'General Platform Question' },
]

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/**
 * Contact FoodCircle page with clearly marked placeholder contact channels and demo inquiry form.
 */
export default function ContactPage() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    topic: 'General Inquiry',
    message: '',
  })
  const [errors, setErrors] = useState({})
  const [submittedDemo, setSubmittedDemo] = useState(false)

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const nextErrors = {}

    if (!form.name.trim()) nextErrors.name = 'Please enter your name.'
    if (!form.email.trim()) {
      nextErrors.email = 'Please enter your email address.'
    } else if (!EMAIL_PATTERN.test(form.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.'
    }
    if (!form.message.trim() || form.message.trim().length < 10) {
      nextErrors.message = 'Please enter a message of at least 10 characters.'
    }

    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setSubmittedDemo(true)
  }

  return (
    <section className="bg-brand-cream/45 px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="mx-auto max-w-5xl space-y-8">
        <div className="max-w-2xl space-y-3">
          <Badge variant="primary" dot icon={<MessageSquare className="h-3.5 w-3.5" />}>
            Community Support
          </Badge>
          <h1 className="font-display-hand text-3xl font-bold text-brand-forest sm:text-5xl">
            Contact FoodCircle
          </h1>
          <p className="text-sm leading-6 text-brand-muted sm:text-base">
            Have questions about donating surplus food, organization approval, or food safety coordination? Reach out using the demo inquiry form below.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left: Placeholder Channels & Useful Links */}
          <div className="space-y-5 lg:col-span-5">
            <Card className="bg-white space-y-4">
              <div className="flex items-center gap-2 text-brand-forest">
                <Mail className="h-5 w-5 text-brand-primary" aria-hidden="true" />
                <h2 className="text-base font-bold">Official Contact Placeholder</h2>
              </div>
              <p className="text-sm leading-6 text-brand-muted">
                Placeholder Email:{' '}
                <span className="font-semibold text-brand-forest">
                  contact-placeholder@foodcircle.example
                </span>
              </p>
              <p className="rounded-xl border border-brand-yellow bg-brand-yellow/45 px-3.5 py-2.5 text-xs text-brand-forest">
                Official email, helpline, and support desk details will be published here once backend support services are connected.
              </p>
            </Card>

            <Card className="bg-white space-y-3 text-sm">
              <p className="flex items-center gap-2 font-bold text-brand-forest">
                <Clock className="h-4 w-4 text-brand-primary" aria-hidden="true" />
                Helpful Shortcuts
              </p>
              <ul className="space-y-2 text-brand-muted">
                <li>
                  <Link to="/how-it-works" className="font-semibold text-brand-primary hover:underline">
                    How FoodCircle Works →
                  </Link>
                </li>
                <li>
                  <Link to="/register?role=receiver" className="font-semibold text-brand-primary hover:underline">
                    Register Receiving Organization →
                  </Link>
                </li>
                <li>
                  <Link to="/terms" className="font-semibold text-brand-primary hover:underline">
                    Food Safety &amp; Community Guidelines →
                  </Link>
                </li>
              </ul>
            </Card>
          </div>

          {/* Right: Demo Inquiry Form */}
          <div className="lg:col-span-7">
            <Card className="bg-white p-6 sm:p-8">
              {submittedDemo ? (
                <div className="space-y-5 py-4 text-center animate-fade-up">
                  <div className="flex justify-center">
                    <Badge variant="warning" size="sm">
                      Frontend Demo Submission
                    </Badge>
                  </div>
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-sage text-brand-forest">
                    <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <div className="space-y-2">
                    <h2 className="text-2xl font-bold text-brand-forest">
                      Message Validated (Demo)
                    </h2>
                    <p className="text-sm leading-6 text-brand-muted">
                      Thank you, <strong>{form.name}</strong>. Your inquiry under{' '}
                      <strong>{form.topic}</strong> passed frontend validation. No actual email or support ticket was sent because the backend support service is not connected yet.
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSubmittedDemo(false)
                      setForm({
                        name: '',
                        email: '',
                        topic: 'General Inquiry',
                        message: '',
                      })
                    }}
                  >
                    Send Another Demo Inquiry
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                  <div className="flex items-center justify-between gap-2 border-b border-brand-border pb-3">
                    <h2 className="text-lg font-bold text-brand-forest">
                      Send an Inquiry
                    </h2>
                    <Badge variant="info" size="sm">
                      Frontend Demo Only
                    </Badge>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <Input
                      label="Your Name"
                      required
                      placeholder="e.g. Karthik Rao"
                      value={form.name}
                      onChange={(e) => updateField('name', e.target.value)}
                      error={errors.name}
                    />
                    <Input
                      label="Email Address"
                      type="email"
                      required
                      placeholder="you@example.org"
                      value={form.email}
                      onChange={(e) => updateField('email', e.target.value)}
                      error={errors.email}
                    />
                  </div>

                  <Select
                    label="Inquiry Topic"
                    options={TOPIC_OPTIONS}
                    value={form.topic}
                    onChange={(e) => updateField('topic', e.target.value)}
                  />

                  <Textarea
                    label="Message"
                    required
                    rows={4}
                    placeholder="Share how we can help your kitchen, organization, or community team..."
                    value={form.message}
                    onChange={(e) => updateField('message', e.target.value)}
                    error={errors.message}
                  />

                  <div className="flex items-start gap-2 rounded-xl bg-brand-cream/65 px-3.5 py-2.5 text-xs text-brand-muted">
                    <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
                    <span>
                      Submission validates inputs in this demo interface without dispatching external messages.
                    </span>
                  </div>

                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    fullWidth
                    rightIcon={<Send className="h-4 w-4" />}
                  >
                    Submit Demo Message
                  </Button>
                </form>
              )}
            </Card>

            <p className="mt-4 flex items-center gap-2 text-xs text-brand-muted">
              <ShieldCheck className="h-4 w-4 text-brand-primary" aria-hidden="true" />
              FoodCircle never sells user or organization contact data.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
