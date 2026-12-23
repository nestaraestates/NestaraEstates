import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Terms and Conditions - User Agreement & Policies',
  description: 'Read the terms and conditions governing the use of Nestara Estates platform, property listings, and professional services.',
  alternates: {
    canonical: '/terms-and-conditions',
  },
}

export default function TermsAndConditions() {
  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <h1 className="font-serif-display text-3xl sm:text-4xl font-semibold mb-6 text-surface-900 dark:text-white">
        Terms and Conditions
      </h1>
      <div className="prose dark:prose-invert max-w-none space-y-6 text-surface-700 dark:text-surface-300">
        <p>
          Welcome to Nestara Estates. These terms and conditions outline the rules and regulations for the use of our website and services.
        </p>

        <h2 className="text-xl font-bold text-surface-900 dark:text-white mt-8 mb-3">1. Acceptance of Terms</h2>
        <p>
          By accessing this website, we assume you accept these terms and conditions. Do not continue to use Nestara Estates if you do not agree to all of the terms and conditions stated on this page.
        </p>

        <h2 className="text-xl font-bold text-surface-900 dark:text-white mt-8 mb-3">2. User Accounts</h2>
        <p>
          When you create an account with us, you must provide accurate, complete, and current information. Failure to do so constitutes a breach of the terms, which may result in immediate termination of your account on our service.
        </p>

        <h2 className="text-xl font-bold text-surface-900 dark:text-white mt-8 mb-3">3. Property Listings</h2>
        <p>
          Users may list properties for sale or rent. You represent and warrant that any information you provide in connection with such listings is accurate and that you have the right to list the property.
        </p>

        <h2 className="text-xl font-bold text-surface-900 dark:text-white mt-8 mb-3">4. Limitation of Liability</h2>
        <p>
          In no event shall Nestara Estates, nor any of its officers, directors, and employees, be held liable for anything arising out of or in any way connected with your use of this website.
        </p>
      </div>
      <div className="mt-10 pt-6 border-t border-surface-200 dark:border-surface-800">
        <Link href="/" className="text-brand-600 hover:text-brand-700 font-semibold text-sm dark:text-brand-400">
          &larr; Back to Home
        </Link>
      </div>
    </div>
  )
}
