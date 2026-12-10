import type { Metadata } from 'next'
import { EmiCalculator } from '@/components/calculators/EmiCalculator'
import { RentVsBuyCalculator } from '@/components/calculators/RentVsBuyCalculator'
import { RoiCalculator } from '@/components/calculators/RoiCalculator'
import { AreaConverter } from '@/components/calculators/AreaConverter'
import {
  ArchitecturalPanel,
  ArchitecturalSectionHeader,
} from '@/components/design-system/ArchitecturalSurface'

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
    <div className="container mx-auto px-4 py-10 max-w-6xl">
      <ArchitecturalSectionHeader
        eyebrow="Financial Clarity"
        title="Financial Tools & Calculators"
        description="Make smart, data-driven real estate decisions. Use our free tools to estimate EMIs, compare renting vs buying, convert areas, and calculate ROI."
        align="center"
        className="mb-12"
      />

      <div className="space-y-10">
        <ArchitecturalPanel id="emi" elevation="2" className="scroll-mt-24 p-6 sm:p-8">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-surface-900 dark:text-white">Mortgage / EMI Calculator</h2>
            <p className="text-surface-500 dark:text-surface-400">Plan your home loan. Estimate your monthly EMI, total interest, and total payable amount.</p>
          </div>
          <EmiCalculator />
        </ArchitecturalPanel>

        <ArchitecturalPanel id="rent-vs-buy" elevation="2" className="scroll-mt-24 p-6 sm:p-8">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-surface-900 dark:text-white">Rent vs Buy Calculator</h2>
            <p className="text-surface-500 dark:text-surface-400">Compare the financial impact of buying a property versus continuing to rent over time.</p>
          </div>
          <RentVsBuyCalculator />
        </ArchitecturalPanel>

        <ArchitecturalPanel id="roi" elevation="2" className="scroll-mt-24 p-6 sm:p-8">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-surface-900 dark:text-white">Property ROI Calculator</h2>
            <p className="text-surface-500 dark:text-surface-400">Evaluate an investment property. Calculate rental yields, appreciation, and total return on investment.</p>
          </div>
          <RoiCalculator />
        </ArchitecturalPanel>

        <ArchitecturalPanel id="area-converter" elevation="2" className="scroll-mt-24 p-6 sm:p-8">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-surface-900 dark:text-white">Area Converter</h2>
            <p className="text-surface-500 dark:text-surface-400">Convert property measurements instantly between Sq Ft, Sq Meter, Acres, Hectares, Bigha, and Gunta.</p>
          </div>
          <AreaConverter />
        </ArchitecturalPanel>
      </div>
    </div>
  )
}
