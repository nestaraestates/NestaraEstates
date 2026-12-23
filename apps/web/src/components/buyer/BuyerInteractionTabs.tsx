'use client'

import { useState } from 'react'
import { MessageSquare, ClipboardList, ChevronLeft, Phone, MessageCircle, CalendarCheck } from 'lucide-react'
import { BuyerDirectChat } from './BuyerDirectChat'
import { EnquiryWidget } from './EnquiryWidget'
import { ArchitecturalPanel } from '@/components/design-system/ArchitecturalSurface'
import { SITE_CONFIG, buildWhatsAppUrl } from '@/config/site'

interface BuyerInteractionTabsProps {
  propertyId: string
  propertyTitle?: string
  buyerId: string | null
  initialEnquiryId: string | null
  profile: { full_name: string | null; email: string | null; phone_number: string | null; address?: string | null } | null
  hasEnquiry: boolean
}

export function BuyerInteractionTabs({
  propertyId,
  propertyTitle,
  buyerId,
  initialEnquiryId,
  profile,
  hasEnquiry,
}: BuyerInteractionTabsProps) {
  const [activeView, setActiveView] = useState<'menu' | 'chat' | 'enquiry'>('menu')

  const whatsappText = propertyTitle
    ? `Hello Nestara Estates, I am interested in "${propertyTitle}". Please share details and site visit availability.`
    : 'Hello Nestara Estates, I would like details and a site visit for this property.'

  if (activeView === 'menu') {
    return (
      <ArchitecturalPanel elevation="2" className="p-5 space-y-4">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-brass-600 dark:text-brass-400">
            Direct Advisory · No Login Wall
          </span>
          <h3 className="font-serif-display text-xl font-semibold text-surface-900 dark:text-white mt-0.5">
            Speak With Nestara Desk
          </h3>
          <p className="text-xs text-surface-500 dark:text-surface-400 mt-1">
            {SITE_CONFIG.advisory.languages.join(' · ')} · {SITE_CONFIG.contact.primaryPhone}
          </p>
        </div>

        {/* Instant No-Login Call, WhatsApp & Visit */}
        <div className="grid grid-cols-2 gap-2.5">
          <a
            href={SITE_CONFIG.contact.primaryPhoneHref}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-surface-300 bg-surface-50 px-3 text-sm font-semibold text-surface-900 hover:border-brand-500 hover:text-brand-700 transition-colors dark:border-surface-700 dark:bg-surface-800 dark:text-white"
          >
            <Phone className="h-4 w-4 text-brand-600" />
            <span>Call Now</span>
          </a>
          <a
            href={buildWhatsAppUrl(whatsappText)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-brand-600 hover:bg-brand-700 px-3 text-sm font-semibold text-white transition-colors"
          >
            <MessageCircle className="h-4 w-4" />
            <span>WhatsApp</span>
          </a>
        </div>

        <a
          href={buildWhatsAppUrl(`Hello Nestara Estates, I would like to book a site visit for "${propertyTitle || 'this listing'}".`)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-brass-500 hover:bg-brass-600 px-4 text-sm font-semibold text-white transition-colors"
        >
          <CalendarCheck className="h-4 w-4" />
          <span>Book Site Visit</span>
        </a>

        <div className="pt-3 border-t border-surface-200 dark:border-surface-800 space-y-2.5">
          {!hasEnquiry && (
            <button
              type="button"
              onClick={() => setActiveView('enquiry')}
              className="w-full flex items-center justify-between p-3.5 bg-surface-50 dark:bg-surface-950 border border-surface-200 dark:border-surface-800 rounded-xl hover:border-brand-400 hover:bg-brand-50/40 dark:hover:bg-brand-950/30 transition-colors group"
            >
              <div className="flex items-center gap-3">
                <div className="bg-brass-50 dark:bg-brass-700/20 p-2 rounded-xl text-brass-600 dark:text-brass-300">
                  <ClipboardList className="h-4 w-4" />
                </div>
                <div className="text-left">
                  <h4 className="text-sm font-bold text-surface-900 dark:text-white group-hover:text-brand-700 dark:group-hover:text-brand-300 transition-colors">
                    Submit Property Enquiry
                  </h4>
                  <p className="text-xs text-surface-500 dark:text-surface-400">
                    Send callback details (no account required)
                  </p>
                </div>
              </div>
            </button>
          )}

          <button
            type="button"
            onClick={() => setActiveView('chat')}
            className="w-full flex items-center justify-between p-3.5 bg-surface-50 dark:bg-surface-950 border border-surface-200 dark:border-surface-800 rounded-xl hover:border-brand-400 hover:bg-brand-50/40 dark:hover:bg-brand-950/30 transition-colors group"
          >
            <div className="flex items-center gap-3">
              <div className="bg-brand-50 dark:bg-brand-950/60 p-2 rounded-xl text-brand-600 dark:text-brand-400">
                <MessageSquare className="h-4 w-4" />
              </div>
              <div className="text-left">
                <h4 className="text-sm font-bold text-surface-900 dark:text-white group-hover:text-brand-700 dark:group-hover:text-brand-300 transition-colors">
                  In-App Portal Chat
                </h4>
                <p className="text-xs text-surface-500 dark:text-surface-400">
                  {buyerId ? 'Continue direct thread with Nestara team' : 'Or use WhatsApp above without login'}
                </p>
              </div>
            </div>
          </button>
        </div>
      </ArchitecturalPanel>
    )
  }

  return (
    <ArchitecturalPanel elevation="2" className="p-4 flex flex-col h-full space-y-3">
      <button
        type="button"
        onClick={() => setActiveView('menu')}
        className="flex min-h-[36px] items-center text-sm font-semibold text-surface-600 hover:text-surface-900 dark:text-surface-400 dark:hover:text-white self-start"
      >
        <ChevronLeft className="h-4 w-4 mr-1" /> Back to contact options
      </button>

      {activeView === 'chat' && (
        <div className="h-[450px]">
          <BuyerDirectChat
            initialEnquiryId={initialEnquiryId}
            propertyId={propertyId}
            buyerId={buyerId ?? ''}
            alwaysOpen={true}
          />
        </div>
      )}

      {activeView === 'enquiry' && (
        <div className="p-0 border-none shadow-none">
          <EnquiryWidget
            propertyId={propertyId}
            profile={profile}
            forceOpen={true}
            onCancel={() => setActiveView('menu')}
          />
        </div>
      )}
    </ArchitecturalPanel>
  )
}
