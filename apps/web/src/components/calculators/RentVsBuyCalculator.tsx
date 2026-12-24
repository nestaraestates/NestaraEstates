'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { formatIndianCurrencyShort } from '@/lib/formatPrice'

export function RentVsBuyCalculator({ defaultPrice = 5000000 }: { defaultPrice?: number }) {
  const safeDefaultPrice = defaultPrice > 0 ? defaultPrice : 5000000
  const suggestedMonthlyRent = Math.max(15000, Math.round((safeDefaultPrice * 0.0025) / 1000) * 1000)

  const [propertyPrice, setPropertyPrice] = useState<number | ''>(safeDefaultPrice)
  const [monthlyRent, setMonthlyRent] = useState<number | ''>(suggestedMonthlyRent)
  const [years, setYears] = useState<number | ''>(10)
  const [stampDutyPct, setStampDutyPct] = useState<number | ''>(8)

  const pPrice = Number(propertyPrice) || 0
  const mRent = Number(monthlyRent) || 0
  const y = Number(years) || 0
  const dutyPct = Number(stampDutyPct) || 0

  const totalRentPaid = mRent * 12 * y
  const estimatedAppreciation = pPrice * Math.pow(1.05, y)
  const buyingCost = pPrice * (1 + dutyPct / 100)

  const isBuyingBetter = estimatedAppreciation - buyingCost > -totalRentPaid

  const formatCurrency = (val: number) => formatIndianCurrencyShort(val)

  return (
    <Card className="border-surface-200 dark:border-surface-800 shadow-sm mt-6 rounded-2xl bg-white dark:bg-surface-900">
      <CardHeader>
        <CardTitle className="font-serif-display text-xl font-semibold text-surface-900 dark:text-white">
          Rent vs Buy Estimator
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold uppercase tracking-wider text-surface-500">
                Property Price (₹)
              </Label>
              <Input
                type="number"
                className="h-11 rounded-xl tabular-nums"
                value={propertyPrice}
                onChange={(e) => setPropertyPrice(e.target.value === '' ? '' : Number(e.target.value))}
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold uppercase tracking-wider text-surface-500">
                Comparable Monthly Rent (₹)
              </Label>
              <Input
                type="number"
                className="h-11 rounded-xl tabular-nums"
                value={monthlyRent}
                onChange={(e) => setMonthlyRent(e.target.value === '' ? '' : Number(e.target.value))}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold uppercase tracking-wider text-surface-500">
                  Horizon (Years)
                </Label>
                <Input
                  type="number"
                  className="h-11 rounded-xl tabular-nums"
                  value={years}
                  onChange={(e) => setYears(e.target.value === '' ? '' : Number(e.target.value))}
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold uppercase tracking-wider text-surface-500">
                  Stamp &amp; Reg. (%)
                </Label>
                <Input
                  type="number"
                  step="0.5"
                  className="h-11 rounded-xl tabular-nums"
                  value={stampDutyPct}
                  onChange={(e) => setStampDutyPct(e.target.value === '' ? '' : Number(e.target.value))}
                />
              </div>
            </div>
          </div>

          <div className="rounded-2xl bg-surface-50 p-5 dark:bg-surface-950 border border-surface-200 dark:border-surface-800 flex flex-col justify-center">
            <h4 className="text-base font-bold mb-4 text-surface-900 dark:text-white">
              Illustrative {y}-Year Comparison
            </h4>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between border-b border-surface-200 pb-2 dark:border-surface-800">
                <span className="text-surface-600 dark:text-surface-400">Cumulative Rent Outflow</span>
                <span className="font-semibold text-brass-700 dark:text-brass-300 tabular-nums">
                  {formatCurrency(totalRentPaid)}
                </span>
              </div>
              <div className="flex justify-between border-b border-surface-200 pb-2 dark:border-surface-800">
                <span className="text-surface-600 dark:text-surface-400">Stamp Duty &amp; Reg. ({dutyPct}%)</span>
                <span className="font-semibold text-surface-700 dark:text-surface-300 tabular-nums">
                  {formatCurrency(Math.round((pPrice * dutyPct) / 100))}
                </span>
              </div>
              <div className="flex justify-between border-b border-surface-200 pb-2 dark:border-surface-800">
                <span className="text-surface-600 dark:text-surface-400">Est. Asset Value (5% p.a.)</span>
                <span className="font-semibold text-brand-700 dark:text-brand-300 tabular-nums">
                  {formatCurrency(estimatedAppreciation)}
                </span>
              </div>
            </div>
            <div
              className={`mt-5 p-3.5 rounded-xl text-center text-sm font-semibold text-white shadow-sm ${
                isBuyingBetter ? 'bg-brand-600' : 'bg-brass-600'
              }`}
            >
              {isBuyingBetter ? 'Long-Term Ownership Favored' : 'Short-Term Renting Favored'}
            </div>
            <p className="mt-3 text-[11px] text-surface-500 dark:text-surface-400">
              Assumptions: {dutyPct}% stamp duty &amp; registration, 5% p.a. illustrative appreciation, {y}-year horizon.
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
