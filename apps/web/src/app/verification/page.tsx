import type { Metadata } from 'next'
import Link from 'next/link'
import { ShieldCheck, CheckCircle2, FileSearch, Home, UserCheck, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  ArchitecturalPanel,
  ArchitecturalSectionHeader,
  PerspectiveTiltCard,
} from '@/components/design-system/ArchitecturalSurface'
import { ArchitecturalReveal } from '@/components/FadeIn'

export const metadata: Metadata = {
  title: 'Property Verification Services - 100% Legal & Document Checks',
  description: 'Understand Nestara Estates 4-step property verification process. Rigorous legal, document, ownership, and physical property checks for stress-free transactions.',
  keywords: [
    'property verification',
    'real estate legal check',
    'title deed verification',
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
    desc: 'We verify the sale deed, property tax receipts, and ensure the title is legally clear with no pending disputes.',
    icon: FileSearch,
    tone: 'text-amber-500 bg-amber-50 dark:bg-amber-950/30',
  },
  {
    title: '2. Identity Verification',
    desc: "We cross-check the owner's government-issued ID against the property documents to prevent fraud.",
    icon: UserCheck,
    tone: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-950/30',
  },
  {
    title: '3. Physical Inspection',
    desc: 'Our on-ground agents visit the property to confirm it physically exists and matches the listed photographs.',
    icon: Home,
    tone: 'text-brand-600 bg-brand-50 dark:bg-brand-950/30',
  },
  {
    title: '4. Encumbrance Check',
    desc: 'We ensure there are no hidden mortgages, loans, or third-party claims on the property before listing it.',
    icon: CheckCircle2,
    tone: 'text-sky-600 bg-sky-50 dark:bg-sky-950/30',
  },
]

export default function VerificationPage() {
  return (
    <div className="min-h-screen bg-surface-50 dark:bg-surface-950 py-12 px-4">
      <div className="container mx-auto max-w-5xl space-y-16">
        {/* Hero Header */}
        <ArchitecturalReveal>
          <div className="text-center space-y-5">
            <div className="flex justify-center">
              <div className="bg-emerald-100 dark:bg-emerald-950/60 p-5 rounded-3xl text-emerald-600 dark:text-emerald-400 arch-elevation-1">
                <ShieldCheck className="h-14 w-14" />
              </div>
            </div>
            <ArchitecturalSectionHeader
              eyebrow="4-Step Verification Standard"
              title="Nestara Verified Properties"
              description="Trust is our foundation. We rigorously verify properties so you can buy, rent, or invest with absolute peace of mind."
              align="center"
            />
          </div>
        </ArchitecturalReveal>

        {/* 4-Step Dimensional Grid */}
        <section>
          <h2 className="text-2xl font-black text-center mb-10 text-surface-900 dark:text-white tracking-tight">
            Our 4-Step Verification Process
          </h2>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
            {VERIFICATION_STEPS.map((step, idx) => (
              <ArchitecturalReveal key={step.title} delay={idx * 0.06}>
                <PerspectiveTiltCard maxTiltDeg={4} className="h-full">
                  <ArchitecturalPanel elevation="1" className="h-full p-5 relative overflow-hidden">
                    <div className={`inline-flex p-3 rounded-2xl mb-4 ${step.tone}`}>
                      <step.icon className="h-7 w-7" />
                    </div>
                    <h3 className="text-lg font-bold mb-2 text-surface-900 dark:text-white">
                      {step.title}
                    </h3>
                    <p className="text-surface-600 dark:text-surface-400 text-sm leading-relaxed">
                      {step.desc}
                    </p>
                  </ArchitecturalPanel>
                </PerspectiveTiltCard>
              </ArchitecturalReveal>
            ))}
          </div>
        </section>

        {/* CTA Banner */}
        <ArchitecturalReveal>
          <ArchitecturalPanel
            elevation="3"
            tone="dark"
            className="rounded-3xl p-6 md:p-12 text-center md:text-left flex flex-col md:flex-row items-center justify-between gap-6"
          >
            <div className="max-w-xl">
              <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-brand-400 mb-2">
                Seller Advantage
              </span>
              <h2 className="text-2xl sm:text-3xl font-black mb-3 text-white tracking-tight">
                Sell Faster with the Verified Badge
              </h2>
              <p className="text-zinc-300 text-base sm:text-lg leading-relaxed">
                Properties with the &ldquo;Nestara Verified&rdquo; badge get stronger buyer confidence and close faster. List your property today and our team will begin verification.
              </p>
            </div>
            <div className="flex-shrink-0">
              <Link href="/list-property">
                <Button size="lg" className="bg-brand-500 hover:bg-brand-600 text-white font-bold h-13 px-8 text-base rounded-xl arch-elevation-2">
                  List &amp; Verify Now <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
            </div>
          </ArchitecturalPanel>
        </ArchitecturalReveal>
      </div>
    </div>
  )
}
