import type { Metadata } from 'next'
import { EmiCalculator } from '@/components/calculators/EmiCalculator'
import { RentVsBuyCalculator } from '@/components/calculators/RentVsBuyCalculator'
import { RoiCalculator } from '@/components/calculators/RoiCalculator'
import { AreaConverter } from '@/components/calculators/AreaConverter'

export const metadata: Metadata = {
  title: 'Real Estate Financial Calculators - EMI, Rent vs Buy, ROI & Area Converter',
  description: 'Free smart real estate calculators: estimate your home loan EMI, compare renting versus buying, compute property ROI, and convert land units.',
  keywords: [
    'EMI calculator',
    'home loan calculator',
    'rent vs buy calculator',
    'real estate ROI calculator',
    'land area converter',
    'property financial tools',
    'Nestara Estates'
  ],
  alternates: {
    canonical: '/tools',
  },
}

export default function ToolsPage() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="text-center mb-16 space-y-4">
        <h1 className="text-2xl md:text-2xl font-black text-zinc-900 dark:text-white tracking-tight">
          Financial <span className="text-amber-500">Tools & Calculators</span>
        </h1>
        <p className="text-xl text-zinc-600 dark:text-zinc-400 max-w-2xl mx-auto">
          Make smart, data-driven real estate decisions. Use our free tools to estimate EMIs, compare renting vs buying, convert areas, and calculate ROI.
        </p>
      </div>

      <div className="space-y-16">
        {/* Mortgage / EMI Calculator */}
        <section id="emi" className="scroll-mt-24">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-zinc-900 dark:text-white">Mortgage / EMI Calculator</h2>
            <p className="text-zinc-500 dark:text-zinc-400">Plan your home loan. Estimate your monthly EMI, total interest, and total payable amount.</p>
          </div>
          <EmiCalculator />
        </section>

        {/* Rent vs Buy Calculator */}
        <section id="rent-vs-buy" className="scroll-mt-24 pt-8 border-t border-zinc-200 dark:border-zinc-800">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-zinc-900 dark:text-white">Rent vs Buy Calculator</h2>
            <p className="text-zinc-500 dark:text-zinc-400">Compare the financial impact of buying a property versus continuing to rent over time.</p>
          </div>
          <RentVsBuyCalculator />
        </section>

        {/* ROI Calculator */}
        <section id="roi" className="scroll-mt-24 pt-8 border-t border-zinc-200 dark:border-zinc-800">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-zinc-900 dark:text-white">Property ROI Calculator</h2>
            <p className="text-zinc-500 dark:text-zinc-400">Evaluate an investment property. Calculate rental yields, appreciation, and total return on investment.</p>
          </div>
          <RoiCalculator />
        </section>

        {/* Area Converter */}
        <section id="area-converter" className="scroll-mt-24 pt-8 border-t border-zinc-200 dark:border-zinc-800">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-zinc-900 dark:text-white">Area Converter</h2>
            <p className="text-zinc-500 dark:text-zinc-400">Convert property measurements instantly between Sq Ft, Sq Meter, Acres, Hectares, Bigha, and Gunta.</p>
          </div>
          <AreaConverter />
        </section>
      </div>
    </div>
  )
}
