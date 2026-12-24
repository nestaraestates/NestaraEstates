'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { formatIndianCurrencyShort } from '@/lib/formatPrice'

export function EmiCalculator({ defaultPrice = 5000000 }: { defaultPrice?: number }) {
  const safeDefaultPrice = defaultPrice > 0 ? defaultPrice : 5000000
  const [price, setPrice] = useState<number | ''>(safeDefaultPrice)
  const [downPayment, setDownPayment] = useState<number | ''>(Math.round(safeDefaultPrice * 0.2))
  const [interestRate, setInterestRate] = useState<number | ''>(8.5)
  const [tenureYears, setTenureYears] = useState<number | ''>(20)

  const p = Number(price) || 0
  const dp = Number(downPayment) || 0
  const ir = Number(interestRate) || 0
  const ty = Number(tenureYears) || 0

  const principal = Math.max(0, p - dp)
  const r = ir / 12 / 100
  const n = ty * 12

  let emi = 0
  let totalInterest = 0
  let totalAmount = p

  if (principal > 0 && r > 0 && n > 0) {
    emi = (principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1)
    const totalPayment = emi * n
    totalAmount = totalPayment + dp
    totalInterest = totalPayment - principal
  }

  const formatCurrency = (val: number) => formatIndianCurrencyShort(val)

  return (
    <Card className="border-surface-200 dark:border-surface-800 shadow-sm rounded-2xl bg-white dark:bg-surface-900">
      <CardHeader>
        <CardTitle className="font-serif-display text-xl font-semibold text-surface-900 dark:text-white">
          EMI Calculator
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid gap-4 md:grid-cols-2">
          {/* Inputs */}
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold uppercase tracking-wider text-surface-500">
                Property Price (₹)
              </Label>
              <Input
                type="number"
                className="h-11 rounded-xl tabular-nums"
                value={price}
                onChange={(e) => setPrice(e.target.value === '' ? '' : Number(e.target.value))}
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold uppercase tracking-wider text-surface-500">
                Down Payment (₹ · 20% default)
              </Label>
              <Input
                type="number"
                className="h-11 rounded-xl tabular-nums"
                value={downPayment}
                onChange={(e) => setDownPayment(e.target.value === '' ? '' : Number(e.target.value))}
                placeholder="e.g. 20% of price"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold uppercase tracking-wider text-surface-500">
                  Interest Rate (%)
                </Label>
                <Input
                  type="number"
                  step="0.1"
                  className="h-11 rounded-xl tabular-nums"
                  value={interestRate}
                  onChange={(e) => setInterestRate(e.target.value === '' ? '' : Number(e.target.value))}
                  placeholder="8.5"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold uppercase tracking-wider text-surface-500">
                  Tenure (Years)
                </Label>
                <Input
                  type="number"
                  className="h-11 rounded-xl tabular-nums"
                  value={tenureYears}
                  onChange={(e) => setTenureYears(e.target.value === '' ? '' : Number(e.target.value))}
                  placeholder="20"
                />
              </div>
            </div>
          </div>

          {/* Outputs */}
          <div className="rounded-2xl bg-brand-50 p-5 dark:bg-brand-950/30 border border-brand-200/70 dark:border-brand-800 flex flex-col justify-center">
            <div className="mb-5 text-center">
              <p className="text-xs font-semibold uppercase tracking-wider text-surface-600 dark:text-surface-400">
                Estimated Monthly EMI
              </p>
              <p className="mt-1 text-3xl font-bold text-brand-700 dark:text-brand-300 tabular-nums">
                {formatCurrency(emi)}
              </p>
            </div>

            <div className="space-y-2.5 text-sm">
              <div className="flex justify-between border-b border-brand-200/60 pb-2 dark:border-brand-800/60">
                <span className="text-surface-600 dark:text-surface-400">Loan Principal</span>
                <span className="font-semibold tabular-nums">
                  {formatCurrency(principal)}
                </span>
              </div>
              <div className="flex justify-between border-b border-brand-200/60 pb-2 dark:border-brand-800/60">
                <span className="text-surface-600 dark:text-surface-400">Total Interest</span>
                <span className="font-semibold tabular-nums">{formatCurrency(totalInterest)}</span>
              </div>
              <div className="flex justify-between font-bold text-surface-900 dark:text-white pt-1">
                <span>Total Payable</span>
                <span className="tabular-nums">{formatCurrency(totalAmount)}</span>
              </div>
            </div>
            <p className="mt-4 pt-3 border-t border-brand-200/50 text-[11px] text-surface-600 dark:text-surface-400">
              Assumptions: 20% down payment, {ir || 8.5}% p.a. rate, {ty || 20}-year tenure (all fields editable).
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
