'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { MessageCircle, Mail } from 'lucide-react'
import { SITE_CONFIG, buildWhatsAppUrl } from '@/config/site'

export function ContactMessageForm() {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [locality, setLocality] = useState('')
  const [message, setMessage] = useState('')

  const compiledText = [
    `Hello Nestara Estates,`,
    name ? `Name: ${name}` : null,
    phone ? `Phone: ${phone}` : null,
    locality ? `Preferred Locality: ${locality}` : null,
    message ? `Details: ${message}` : null,
  ]
    .filter(Boolean)
    .join('\n')

  const handleWhatsApp = (e: React.FormEvent) => {
    e.preventDefault()
    window.open(buildWhatsAppUrl(compiledText), '_blank', 'noopener,noreferrer')
  }

  const mailtoHref = `mailto:${SITE_CONFIG.contact.email}?subject=${encodeURIComponent(
    `Nestara Bengaluru Enquiry${locality ? ` - ${locality}` : ''}`
  )}&body=${encodeURIComponent(compiledText)}`

  return (
    <form onSubmit={handleWhatsApp} className="space-y-5">
      <div className="grid md:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="text-xs font-bold uppercase tracking-wider text-surface-600 dark:text-surface-300">
            Full Name
          </label>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
            required
            className="h-11 rounded-xl bg-surface-50 dark:bg-surface-950"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-bold uppercase tracking-wider text-surface-600 dark:text-surface-300">
            Phone Number
          </label>
          <Input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+91 98xxx xxxxx"
            required
            className="h-11 rounded-xl bg-surface-50 dark:bg-surface-950"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-bold uppercase tracking-wider text-surface-600 dark:text-surface-300">
          Preferred Bengaluru Locality
        </label>
        <Input
          value={locality}
          onChange={(e) => setLocality(e.target.value)}
          placeholder="e.g. Whitefield, Sarjapur Road, Devanahalli, Hoskote"
          className="h-11 rounded-xl bg-surface-50 dark:bg-surface-950"
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-bold uppercase tracking-wider text-surface-600 dark:text-surface-300">
          Requirement Details
        </label>
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
          className="w-full min-h-[140px] rounded-xl border border-surface-200 bg-surface-50 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-600 dark:border-surface-800 dark:bg-surface-950 dark:text-white"
          placeholder="Tell us if you are looking for a plot, villa, or home, your budget range, and preferred visit time..."
        />
      </div>

      <div className="flex flex-wrap gap-3">
        <Button
          type="submit"
          className="h-11 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold px-6"
        >
          <MessageCircle className="mr-2 h-4 w-4" />
          Send via WhatsApp
        </Button>
        <a
          href={mailtoHref}
          className="inline-flex h-11 items-center justify-center rounded-xl border border-surface-300 bg-white px-6 text-sm font-semibold text-surface-800 hover:bg-surface-100 transition-colors dark:border-surface-700 dark:bg-surface-900 dark:text-white"
        >
          <Mail className="mr-2 h-4 w-4 text-brand-600" />
          Send via Email
        </a>
      </div>
    </form>
  )
}
