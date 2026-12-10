'use client'

import { useState } from 'react'
import { MessageSquare, ClipboardList, ChevronLeft } from 'lucide-react'
import { BuyerDirectChat } from './BuyerDirectChat'
import { EnquiryWidget } from './EnquiryWidget'
import { ArchitecturalPanel } from '@/components/design-system/ArchitecturalSurface'

interface BuyerInteractionTabsProps {
  propertyId: string
  buyerId: string | null
  initialEnquiryId: string | null
  profile: { full_name: string | null; email: string | null; phone_number: string | null; address?: string | null } | null
  hasEnquiry: boolean
}

export function BuyerInteractionTabs({
  propertyId,
  buyerId,
  initialEnquiryId,
  profile,
  hasEnquiry,
}: BuyerInteractionTabsProps) {
  const [activeView, setActiveView] = useState<'menu' | 'chat' | 'enquiry'>('menu')

  if (activeView === 'menu') {
    return (
      <ArchitecturalPanel elevation="2" className="p-5 space-y-3">
        <div className="mb-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
            Connect With Nestara
          </span>
          <h3 className="text-lg font-extrabold text-surface-900 dark:text-white mt-0.5">
            Interested in this property?
          </h3>
        </div>

        {!hasEnquiry && (
          <button
            type="button"
            onClick={() => setActiveView('enquiry')}
            className="w-full flex items-center justify-between p-4 bg-surface-50 dark:bg-surface-950 border border-amber-200/80 dark:border-amber-900/50 rounded-xl hover:bg-amber-50 dark:hover:bg-amber-950/30 arch-elevation-1 hover:arch-elevation-2 arch-transition group"
          >
            <div className="flex items-center gap-3">
              <div className="bg-amber-100 dark:bg-amber-900/50 p-2.5 rounded-xl text-amber-600 dark:text-amber-400">
                <ClipboardList className="h-5 w-5" />
              </div>
              <div className="text-left">
                <h4 className="font-bold text-surface-900 dark:text-white group-hover:text-amber-700 dark:group-hover:text-amber-400 transition-colors">
                  Apply for Enquiry
                </h4>
                <p className="text-xs text-surface-500 dark:text-surface-400">
                  Submit your details to the agent
                </p>
              </div>
            </div>
          </button>
        )}

        <button
          type="button"
          onClick={() => setActiveView('chat')}
          className="w-full flex items-center justify-between p-4 bg-surface-50 dark:bg-surface-950 border border-emerald-200/80 dark:border-emerald-900/50 rounded-xl hover:bg-emerald-50 dark:hover:bg-emerald-950/30 arch-elevation-1 hover:arch-elevation-2 arch-transition group"
        >
          <div className="flex items-center gap-3">
            <div className="bg-emerald-100 dark:bg-emerald-900/50 p-2.5 rounded-xl text-emerald-600 dark:text-emerald-400">
              <MessageSquare className="h-5 w-5" />
            </div>
            <div className="text-left">
              <h4 className="font-bold text-surface-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors">
                Chat with Agent
              </h4>
              <p className="text-xs text-surface-500 dark:text-surface-400">
                Instantly message our team
              </p>
            </div>
          </div>
        </button>
      </ArchitecturalPanel>
    )
  }

  return (
    <ArchitecturalPanel elevation="2" className="p-4 flex flex-col h-full space-y-3">
      <button
        type="button"
        onClick={() => setActiveView('menu')}
        className="flex items-center text-sm font-bold text-surface-500 hover:text-surface-900 dark:text-surface-400 dark:hover:text-white self-start"
      >
        <ChevronLeft className="h-4 w-4 mr-1" /> Back to options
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
