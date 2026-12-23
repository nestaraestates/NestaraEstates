'use client'

import { useState } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { submitEnquiry } from '@/app/property/[id]/actions'

interface EnquiryWidgetProps {
  propertyId: string
  profile: { full_name?: string | null; email?: string | null; phone_number?: string | null; address?: string | null } | null
  forceOpen?: boolean
  onCancel?: () => void
}

export function EnquiryWidget({ propertyId, profile, forceOpen = false, onCancel }: EnquiryWidgetProps) {
  const [isOpen, setIsOpen] = useState(forceOpen)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formVals, setFormVals] = useState({
    name: profile?.full_name || '',
    email: profile?.email || '',
    phone: profile?.phone_number || '+91 ',
    address: profile?.address || ''
  })

  if (!isOpen) {
    return (
      <div className="rounded-2xl border border-surface-200 bg-white p-5 shadow-sm text-center dark:border-surface-800 dark:bg-surface-900">
        <h3 className="font-serif-display text-xl font-semibold text-surface-900 dark:text-white mb-2">
          Interested in this property?
        </h3>
        <p className="text-sm text-surface-500 dark:text-surface-400 mb-5">
          Submit your enquiry to schedule a visit or verify documents.
        </p>
        <Button onClick={() => setIsOpen(true)} className="w-full h-11 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold">
          Submit Property Enquiry
        </Button>
      </div>
    )
  }

  return (
    <div className={forceOpen ? 'p-2' : 'rounded-2xl border border-surface-200 bg-white p-5 shadow-sm dark:border-surface-800 dark:bg-surface-900'}>
      <div className="mb-5">
        <h3 className="font-serif-display text-xl font-semibold text-surface-900 dark:text-white">
          Contact Nestara Desk
        </h3>
        <p className="mt-1 text-xs text-surface-600 dark:text-surface-400">
          Share your contact details for callback and document walkthrough.
        </p>
      </div>

      <form
        action={async (formData) => {
          setIsSubmitting(true)
          await submitEnquiry(formData)
        }}
        className="space-y-3.5"
      >
        <input type="hidden" name="property_id" value={propertyId} />

        <div>
          <label className="text-xs font-bold text-surface-500 dark:text-surface-400 uppercase mb-1 block">Full Name</label>
          <Input name="name" value={formVals.name} onChange={e => setFormVals({ ...formVals, name: e.target.value })} placeholder="Your Name" required className="h-11 rounded-xl bg-surface-50 dark:bg-surface-950" />
        </div>

        <div>
          <label className="text-xs font-bold text-surface-500 dark:text-surface-400 uppercase mb-1 block">Email</label>
          <Input name="email" type="email" value={formVals.email} onChange={e => setFormVals({ ...formVals, email: e.target.value })} placeholder="Your Email" required className="h-11 rounded-xl bg-surface-50 dark:bg-surface-950" />
        </div>

        <div>
          <label className="text-xs font-bold text-surface-500 dark:text-surface-400 uppercase mb-1 block">Phone Number</label>
          <Input name="phone" value={formVals.phone} onChange={e => setFormVals({ ...formVals, phone: e.target.value })} placeholder="Your Phone Number" required className="h-11 rounded-xl bg-surface-50 dark:bg-surface-950" />
        </div>

        <div>
          <label className="text-xs font-bold text-surface-500 dark:text-surface-400 uppercase mb-1 block">City / Address</label>
          <Input name="address" value={formVals.address} onChange={e => setFormVals({ ...formVals, address: e.target.value })} placeholder="Your City or Address" required className="h-11 rounded-xl bg-surface-50 dark:bg-surface-950" />
        </div>

        <div>
          <label className="text-xs font-bold text-surface-500 dark:text-surface-400 uppercase mb-1 block">Message</label>
          <textarea
            name="message"
            className="w-full flex min-h-[84px] rounded-xl border border-surface-200 bg-surface-50 dark:border-surface-800 dark:bg-surface-950 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-600 dark:text-white"
            placeholder="I am interested in viewing this property and checking documents..."
            required
          />
        </div>

        <div className="flex gap-2 pt-1">
          <Button type="button" variant="outline" onClick={() => (onCancel ? onCancel() : setIsOpen(false))} className="flex-1 h-11 rounded-xl">
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting} className="flex-1 h-11 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold">
            {isSubmitting ? 'Sending...' : 'Submit'}
          </Button>
        </div>
      </form>
    </div>
  )
}
