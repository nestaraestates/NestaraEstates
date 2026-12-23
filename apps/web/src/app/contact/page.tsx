import type { Metadata } from 'next'
import { Mail, Phone, MapPin, MessageCircle, ShieldCheck, CalendarCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  ArchitecturalPanel,
  ArchitecturalSectionHeader,
} from '@/components/design-system/ArchitecturalSurface'
import { SITE_CONFIG, buildWhatsAppUrl } from '@/config/site'
import { ContactMessageForm } from './ContactMessageForm'

export const metadata: Metadata = {
  title: 'Contact Desk - Bengaluru Property Support & Site Visits',
  description:
    'Contact Nestara Estates in Bengaluru by phone, WhatsApp, or email for property verification, site visits, and listing assistance.',
  keywords: [
    'contact Nestara Estates',
    'Bengaluru real estate support',
    'book site visit Bengaluru',
    'Nestara Estates phone WhatsApp',
  ],
  alternates: {
    canonical: '/contact',
  },
}

export default function ContactPage() {
  return (
    <div className="container mx-auto px-4 py-10 sm:py-14 max-w-6xl space-y-12">
      <ArchitecturalSectionHeader
        as="h1"
        eyebrow="Bengaluru Advisory Desk"
        title="Speak With Nestara Estates"
        description="Reach our team directly via phone or WhatsApp for site visits, plot or villa document checks, and listing enquiries."
        align="center"
      />

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Direct Contact Information */}
        <div className="lg:col-span-1 space-y-6">
          <ArchitecturalPanel elevation="2" tone="dark" className="p-6 sm:p-8 space-y-6">
            <h2 className="font-serif-display text-2xl font-semibold text-white">
              Direct Contact
            </h2>

            <div className="space-y-5">
              <div className="flex items-start gap-3.5">
                <div className="bg-white/10 p-3 rounded-xl text-brass-300 shrink-0">
                  <Phone className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-bold text-surface-400 uppercase tracking-wider mb-1">
                    Call Desk
                  </p>
                  <a
                    href={SITE_CONFIG.contact.primaryPhoneHref}
                    className="block text-white font-semibold hover:text-brass-300 transition-colors tabular-nums"
                  >
                    {SITE_CONFIG.contact.primaryPhone}
                  </a>
                  <a
                    href={SITE_CONFIG.contact.secondaryPhoneHref}
                    className="block text-sm text-surface-300 hover:text-white transition-colors mt-0.5 tabular-nums"
                  >
                    {SITE_CONFIG.contact.secondaryPhone} (Alternate)
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="bg-white/10 p-3 rounded-xl text-brand-300 shrink-0">
                  <MessageCircle className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-bold text-surface-400 uppercase tracking-wider mb-1">
                    WhatsApp
                  </p>
                  <a
                    href={buildWhatsAppUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-white font-semibold hover:text-brand-300 transition-colors tabular-nums"
                  >
                    {SITE_CONFIG.contact.whatsappDisplay}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="bg-white/10 p-3 rounded-xl text-brand-300 shrink-0">
                  <Mail className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-bold text-surface-400 uppercase tracking-wider mb-1">
                    Official Email
                  </p>
                  <a
                    href={SITE_CONFIG.contact.emailHref}
                    className="text-white font-medium hover:text-brand-300 transition-colors break-all"
                  >
                    {SITE_CONFIG.contact.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="bg-white/10 p-3 rounded-xl text-brass-300 shrink-0">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[11px] font-bold text-surface-400 uppercase tracking-wider mb-1">
                    Service Region
                  </p>
                  <p className="text-white font-medium">
                    {SITE_CONFIG.city}, {SITE_CONFIG.state}
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-white/10 space-y-3">
              <div className="flex items-start gap-2 text-xs text-surface-300 leading-relaxed">
                <ShieldCheck className="h-4 w-4 text-brass-300 shrink-0 mt-0.5" />
                <span>{SITE_CONFIG.legal.reraNote}</span>
              </div>
              <a
                href={buildWhatsAppUrl('Hello Nestara Estates, I would like to book a site visit in Bengaluru.')}
                target="_blank"
                rel="noopener noreferrer"
                className="block"
              >
                <Button className="w-full h-11 rounded-xl bg-brand-500 hover:bg-brand-400 text-white font-semibold">
                  <CalendarCheck className="mr-2 h-4 w-4" />
                  Book Site Visit on WhatsApp
                </Button>
              </a>
            </div>
          </ArchitecturalPanel>
        </div>

        {/* Contact Form -> Opens Pre-filled WhatsApp or Email */}
        <div className="lg:col-span-2">
          <ArchitecturalPanel elevation="2" className="p-6 md:p-10">
            <h2 className="font-serif-display text-2xl sm:text-3xl font-semibold mb-2 text-surface-900 dark:text-white">
              Send an Enquiry
            </h2>
            <p className="text-sm text-surface-600 dark:text-surface-400 mb-6">
              Share your locality preference and budget — sends directly via WhatsApp or your email app without requiring login.
            </p>
            <ContactMessageForm />
          </ArchitecturalPanel>
        </div>
      </div>
    </div>
  )
}
