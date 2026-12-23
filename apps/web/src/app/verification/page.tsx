import type { Metadata } from 'next'
import Link from 'next/link'
import { ShieldCheck, CheckCircle2, FileSearch, Home, UserCheck, ArrowRight, FileCheck2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  ArchitecturalPanel,
  ArchitecturalSectionHeader,
} from '@/components/design-system/ArchitecturalSurface'
import { ArchitecturalReveal } from '@/components/FadeIn'
import { SITE_CONFIG } from '@/config/site'

export const metadata: Metadata = {
  title: 'Property Verification Process - Legal & Document Checks',
  description:
    'Understand Nestara Estates 4-step property verification process and document checklist for plots, land, villas, and homes in Bengaluru.',
  keywords: [
    'property verification Bengaluru',
    'title deed verification',
    'encumbrance certificate check',
    'verified property listings',
    'Nestara Estates',
  ],
  alternates: {
    canonical: '/verification',
  },
}

const VERIFICATION_STEPS = [
  {
    title: '1. Title & Legal Check',
    desc: 'We review the registered sale deed, mother deed lineage, and tax receipts to check title continuity.',
    icon: FileSearch,
    tone: 'text-brass-600 bg-brass-50 dark:bg-brass-700/20 dark:text-brass-300',
  },
  {
    title: '2. Identity Verification',
    desc: 'Owner government-issued identification is cross-checked against property records.',
    icon: UserCheck,
    tone: 'text-brand-700 bg-brand-50 dark:bg-brand-950/50 dark:text-brand-300',
  },
  {
    title: '3. Physical Inspection',
    desc: 'Field visits confirm road access, surrounding landmarks, and alignment with listed photographs.',
    icon: Home,
    tone: 'text-brand-700 bg-brand-50 dark:bg-brand-950/50 dark:text-brand-300',
  },
  {
    title: '4. Encumbrance Check',
    desc: 'Encumbrance Certificate (EC) review checks for recorded mortgages, liens, or third-party claims.',
    icon: CheckCircle2,
    tone: 'text-brass-600 bg-brass-50 dark:bg-brass-700/20 dark:text-brass-300',
  },
]

export default function VerificationPage() {
  return (
    <div className="min-h-screen bg-surface-50 dark:bg-surface-950 py-12 px-4">
      <div className="container mx-auto max-w-5xl space-y-14">
        <ArchitecturalReveal>
          <div className="text-center space-y-5">
            <div className="flex justify-center">
              <div className="bg-brand-50 dark:bg-brand-950/60 p-5 rounded-3xl text-brand-700 dark:text-brand-300 arch-elevation-1 border border-brand-200 dark:border-brand-800">
                <ShieldCheck className="h-12 w-12" />
              </div>
            </div>
            <ArchitecturalSectionHeader
              as="h1"
              eyebrow="4-Step Verification Standard"
              title="Nestara Verified Properties"
              description="Properties receive the Verified badge only after structured legal and physical checks pass. Listings awaiting review remain clearly labeled Pending."
              align="center"
            />
          </div>
        </ArchitecturalReveal>

        {/* 4-Step Grid */}
        <section>
          <h2 className="font-serif-display text-2xl sm:text-3xl font-semibold text-center mb-8 text-surface-900 dark:text-white">
            Our 4-Step Verification Process
          </h2>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
            {VERIFICATION_STEPS.map((step) => (
              <ArchitecturalPanel key={step.title} elevation="1" className="h-full p-5">
                <div className={`inline-flex p-3 rounded-2xl mb-4 ${step.tone}`}>
                  <step.icon className="h-6 w-6" />
                </div>
                <h3 className="text-base font-bold mb-2 text-surface-900 dark:text-white">
                  {step.title}
                </h3>
                <p className="text-surface-600 dark:text-surface-400 text-sm leading-relaxed">
                  {step.desc}
                </p>
              </ArchitecturalPanel>
            ))}
          </div>
        </section>

        {/* Document Checklist */}
        <section>
          <ArchitecturalPanel elevation="1" className="p-6 sm:p-8 space-y-5">
            <h2 className="font-serif-display text-2xl font-semibold text-surface-900 dark:text-white">
              Bengaluru Document Checklist
            </h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {SITE_CONFIG.verificationChecklist.map((doc) => (
                <div
                  key={doc.key}
                  className="flex items-start gap-3 rounded-xl border border-surface-200 bg-surface-50 p-4 dark:border-surface-800 dark:bg-surface-950"
                >
                  <FileCheck2 className="h-5 w-5 text-brand-600 shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-sm font-bold text-surface-900 dark:text-white">{doc.title}</h3>
                    <p className="text-xs text-surface-600 dark:text-surface-400 mt-1">{doc.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </ArchitecturalPanel>
        </section>

        {/* CTA Banner */}
        <ArchitecturalPanel
          elevation="2"
          tone="dark"
          className="rounded-3xl p-6 md:p-10 text-center md:text-left flex flex-col md:flex-row items-center justify-between gap-6"
        >
          <div className="max-w-xl">
            <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-brass-300 mb-2">
              For Property Owners
            </span>
            <h2 className="font-serif-display text-2xl sm:text-3xl font-semibold mb-2 text-white">
              List &amp; Submit Documents for Verification
            </h2>
            <p className="text-surface-300 text-sm sm:text-base leading-relaxed">
              Submit your plot, land, or residential listing and our team will review your documents before publishing the Verified status.
            </p>
          </div>
          <div className="flex-shrink-0">
            <Link href="/list-property">
              <Button size="lg" className="bg-brand-500 hover:bg-brand-400 text-white font-semibold h-12 px-7 rounded-xl">
                List Property <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </ArchitecturalPanel>
      </div>
    </div>
  )
}
