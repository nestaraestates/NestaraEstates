'use client'

import { useState } from 'react'
import dynamic from 'next/dynamic'
import { createServiceRequest } from './actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { CardContent } from '@/components/ui/card'
import { HardHat, Ruler, Calendar, IndianRupee, MapPin, Loader2, Home } from 'lucide-react'
import { ArchitecturalPanel } from '@/components/design-system/ArchitecturalSurface'

const PlotBuild3DPreview = dynamic(
  () => import('@/components/3d/PlotBuild3DPreview').then((mod) => mod.PlotBuild3DPreview),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[320px] sm:h-[400px] w-full items-center justify-center rounded-2xl bg-[#090f17] text-xs font-bold text-emerald-400">
        Loading 3D Plot Massing Studio...
      </div>
    ),
  }
)

export default function BuildYourHomePage() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [plotSqft, setPlotSqft] = useState(2400)
  const [floorsCount, setFloorsCount] = useState(2)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setIsSubmitting(true)
    setErrorMsg('')
    const formData = new FormData(e.currentTarget)
    
    
    try {
      const res = await createServiceRequest(formData)
      if (res?.error) setErrorMsg(res.error)
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-surface-50 dark:bg-surface-950 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-brand-100 dark:bg-brand-950/60 mb-4">
            <Home className="w-7 h-7 text-brand-600 dark:text-brand-400" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-surface-900 dark:text-white tracking-tight mb-3">
            Build Your Dream Home in 3D
          </h1>
          <p className="text-base sm:text-lg text-surface-600 dark:text-surface-400 max-w-2xl mx-auto">
            Configure your plot dimensions and floors to preview live 3D architectural massing, then connect directly with verified architects and builders.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Live Parametric 3D Plot Studio */}
          <ArchitecturalPanel elevation="2" tone="dark" className="lg:col-span-5 lg:sticky lg:top-24 p-4 sm:p-5 space-y-4">
            <PlotBuild3DPreview
              plotSqft={plotSqft}
              floorsCount={floorsCount}
              progress={1}
              lighting="dusk"
              heightClassName="h-[320px] sm:h-[380px]"
            />
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                <span className="text-zinc-400 block">Footprint Target</span>
                <span className="text-sm font-black text-white tabular-nums">{plotSqft} sq.ft</span>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 p-3">
                <span className="text-zinc-400 block">Elevation Stack</span>
                <span className="text-sm font-black text-emerald-400">
                  {floorsCount === 1 ? 'Ground Only' : `G + ${floorsCount - 1} Floors`}
                </span>
              </div>
            </div>
            <p className="text-[11px] text-zinc-400 leading-relaxed">
              Representative parametric study updating dynamically as you adjust plot area and stories. Exact structural drawings will be prepared by your shortlisted architect.
            </p>
          </ArchitecturalPanel>

          <ArchitecturalPanel elevation="2" className="lg:col-span-7 overflow-hidden rounded-2xl">
            <div className="bg-zinc-950 px-6 sm:px-8 py-6 border-b border-white/10">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <HardHat className="w-6 h-6 text-emerald-400" />
                Project Requirements
              </h2>
              <p className="text-zinc-400 text-sm mt-1">Fill out the details below to generate quotes.</p>
            </div>
          
          <CardContent className="p-8">
            <form onSubmit={handleSubmit} className="space-y-8">
              {errorMsg && (
                <div className="p-4 bg-red-50 text-red-700 border border-red-200 rounded-xl text-sm font-medium">
                  {errorMsg}
                </div>
              )}
              
              <div className="space-y-3 mb-8">
                <Label htmlFor="service_category" className="flex items-center gap-2 text-surface-700">
                  <HardHat className="w-4 h-4 text-brand-500" /> What do you need help with?
                </Label>
                <select 
                  id="service_category" 
                  name="service_category" 
                  required 
                  className="flex h-12 w-full items-center justify-between rounded-md border border-zinc-200 bg-white px-3 py-2 text-base ring-offset-white focus:outline-none focus:ring-2 focus:ring-zinc-950 focus:ring-offset-2"
                >
                  <option value="">Select a service type...</option>
                  <option value="Full Home Construction">Full Home Construction</option>
                  <option value="Interior Design">Interior Design Only</option>
                  <option value="Renovation">Home Renovation & Remodeling</option>
                  <option value="Plumbing">Plumbing Services</option>
                  <option value="Electrical">Electrical Work</option>
                  <option value="Painting">Painting</option>
                  <option value="Carpentry">Carpentry & Woodwork</option>
                  <option value="Other">Other Maintenance Work</option>
                </select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-3">
                  <Label htmlFor="city" className="flex items-center gap-2 text-surface-700">
                    <MapPin className="w-4 h-4 text-brand-500" /> City / Location
                  </Label>
                  <Input id="city" name="city" required placeholder="e.g. Bengaluru" className="h-12 text-base" />
                </div>
                
                <div className="space-y-3">
                  <Label htmlFor="plot_size" className="flex items-center gap-2 text-surface-700">
                    <Ruler className="w-4 h-4 text-brand-500" /> Plot Size (sq.ft)
                  </Label>
                  <Input
                    id="plot_size"
                    name="plot_size"
                    type="number"
                    required
                    value={plotSqft}
                    onChange={(e) => setPlotSqft(Math.max(400, Number(e.target.value) || 400))}
                    placeholder="e.g. 2400"
                    className="h-12 text-base"
                  />
                </div>

                <div className="space-y-3">
                  <Label htmlFor="floors" className="flex items-center gap-2 text-surface-700">
                    <Home className="w-4 h-4 text-brand-500" /> Number of Floors
                  </Label>
                  <select 
                    id="floors" 
                    name="floors" 
                    required 
                    value={floorsCount === 4 ? '4+' : String(floorsCount)}
                    onChange={(e) => setFloorsCount(e.target.value === '4+' ? 4 : Number(e.target.value) || 1)}
                    className="flex h-12 w-full items-center justify-between rounded-md border border-zinc-200 bg-white px-3 py-2 text-base ring-offset-white focus:outline-none focus:ring-2 focus:ring-zinc-950 focus:ring-offset-2"
                  >
                    <option value="1">1 (Ground Only)</option>
                    <option value="2">2 (G + 1)</option>
                    <option value="3">3 (G + 2)</option>
                    <option value="4+">4+ Floors</option>
                  </select>
                </div>

                <div className="space-y-3">
                  <Label htmlFor="budget_approx" className="flex items-center gap-2 text-surface-700">
                    <IndianRupee className="w-4 h-4 text-brand-500" /> Approximate Budget (₹)
                  </Label>
                  <select 
                    id="budget_approx" 
                    name="budget_approx" 
                    required 
                    className="flex h-12 w-full items-center justify-between rounded-md border border-zinc-200 bg-white px-3 py-2 text-base ring-offset-white focus:outline-none focus:ring-2 focus:ring-zinc-950 focus:ring-offset-2"
                  >
                    <option value="">Select an approximate budget...</option>
                    <option value="50000">Under ₹50k</option>
                    <option value="100000">₹50k - ₹1 Lakh</option>
                    <option value="500000">₹1 Lakh - ₹5 Lakhs</option>
                    <option value="1500000">₹5 Lakhs - ₹15 Lakhs</option>
                    <option value="1500001">₹15 Lakhs - ₹25 Lakhs</option>
                    <option value="2500000">₹25 Lakhs - ₹35 Lakhs</option>
                    <option value="3500000">₹35 Lakhs - ₹45 Lakhs</option>
                    <option value="4500000">₹45 Lakhs - ₹55 Lakhs</option>
                    <option value="5500000">₹55 Lakhs - ₹65 Lakhs</option>
                    <option value="6500000">₹65 Lakhs - ₹75 Lakhs</option>
                    <option value="7500000">₹75 Lakhs - ₹85 Lakhs</option>
                    <option value="8500000">₹85 Lakhs - ₹95 Lakhs</option>
                    <option value="9500000">₹95 Lakhs - ₹1 Crore</option>
                    <option value="10000000">₹1 Crore - ₹5 Crores</option>
                    <option value="50000000">₹5 Crores +</option>
                  </select>
                </div>
              </div>

              <div className="space-y-3">
                <Label htmlFor="start_date" className="flex items-center gap-2 text-surface-700">
                  <Calendar className="w-4 h-4 text-brand-500" /> Expected Start Date
                </Label>
                <select 
                  id="start_date" 
                  name="start_date" 
                  required 
                  className="flex h-12 w-full items-center justify-between rounded-md border border-zinc-200 bg-white px-3 py-2 text-base ring-offset-white focus:outline-none focus:ring-2 focus:ring-zinc-950 focus:ring-offset-2"
                >
                  <option value="Immediately">Immediately</option>
                  <option value="Within 1 Month">Within 1 Month</option>
                  <option value="1-3 Months">1-3 Months</option>
                  <option value="Just exploring/No timeline">Just exploring (No strict timeline)</option>
                </select>
              </div>

              <div className="space-y-3">
                <Label htmlFor="description" className="text-surface-700">Specific Requirements & Details</Label>
                <textarea 
                  id="description" 
                  name="description" 
                  required 
                  rows={4} 
                  placeholder="Describe your vision, preferred materials, or any special requirements like Vaastu compliance..."
                  className="flex min-h-[80px] w-full rounded-md border border-zinc-200 bg-white px-3 py-2 text-base ring-offset-white placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-y p-4"
                />
              </div>

              <div className="pt-6 border-t border-surface-200">
                <Button type="submit" size="lg" disabled={isSubmitting} className="w-full h-14 text-lg font-bold bg-brand-600 hover:bg-brand-700 shadow-md">
                  {isSubmitting && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
                  Generate Professional Quotes
                </Button>
                <p className="text-center text-sm text-surface-500 mt-4">
                  By submitting, you agree to let verified professionals contact you with quotations.
                </p>
              </div>
            </form>
          </CardContent>
          </ArchitecturalPanel>
        </div>
      </div>
    </div>
  )
}
