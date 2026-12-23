import type { Metadata } from 'next'
import Link from 'next/link'
import { SITE_CONFIG } from '@/config/site'

export const metadata: Metadata = {
  title: 'Privacy Policy - Nestara Estates',
  description:
    'General website privacy policy for Nestara Estates explaining how enquiry, account, and contact information is handled.',
  alternates: {
    canonical: '/privacy',
  },
}

export default function PrivacyPolicyPage() {
  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <div className="mb-8 rounded-2xl border border-brass-300/70 bg-brass-50 p-4 text-xs font-medium text-brass-700 dark:border-brass-600/40 dark:bg-brass-700/20 dark:text-brass-200">
        Note: {SITE_CONFIG.legal.privacyReviewNote} {SITE_CONFIG.legal.reraNote}
      </div>

      <h1 className="font-serif-display text-3xl sm:text-4xl font-semibold mb-6 text-surface-900 dark:text-white">
        Privacy Policy
      </h1>

      <div className="space-y-6 text-surface-700 dark:text-surface-300 leading-relaxed text-sm sm:text-base">
        <p>
          This Privacy Policy describes how {SITE_CONFIG.brandName} handles information submitted when you browse listings, create an account, submit an enquiry, or contact our team via phone, WhatsApp, or email.
        </p>

        <section className="space-y-2">
          <h2 className="text-xl font-bold text-surface-900 dark:text-white">
            1. Information You Provide
          </h2>
          <p>
            When you submit an enquiry, list a property, or register an account, you may provide your name, email address, phone number, residential address, and property-related notes. This information is used solely to respond to your request, coordinate site visits, and provide platform functionality.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-xl font-bold text-surface-900 dark:text-white">
            2. Authentication &amp; Essential Cookies
          </h2>
          <p>
            Essential session cookies and local browser preferences are used to keep signed-in users authenticated and preserve your selected city or comparison shortlist.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-xl font-bold text-surface-900 dark:text-white">
            3. Third-Party Links (WhatsApp &amp; Phone)
          </h2>
          <p>
            When you choose to initiate a WhatsApp message or phone call using the direct contact links on this website, your communication takes place directly through your chosen messaging or telephony provider.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-xl font-bold text-surface-900 dark:text-white">
            4. Contact for Privacy Questions
          </h2>
          <p>
            For questions about your account or submitted enquiry details, contact{' '}
            <a
              href={SITE_CONFIG.contact.emailHref}
              className="text-brand-600 underline hover:text-brand-700 dark:text-brand-400"
            >
              {SITE_CONFIG.contact.email}
            </a>{' '}
            or call {SITE_CONFIG.contact.primaryPhone}.
          </p>
        </section>
      </div>

      <div className="mt-10 pt-6 border-t border-surface-200 dark:border-surface-800">
        <Link href="/" className="text-brand-600 hover:text-brand-700 font-semibold text-sm dark:text-brand-400">
          &larr; Back to Home
        </Link>
      </div>
    </div>
  )
}
