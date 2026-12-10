import { createClient } from '@/utils/supabase/server'
import AdSlotClient from './AdSlotClient'
import { ArchitecturalPageHeader } from '@/components/design-system/ArchitecturalSurface'

export const dynamic = 'force-dynamic'

export default async function MobileAdsPage() {
  const supabase = await createClient()

  const { data: ads } = await supabase
    .from('mobile_ads')
    .select('*')
    .order('slot_number', { ascending: true })

  const adSlots = [1, 2, 3, 4].map(slot_number => {
    return ads?.find(ad => ad.slot_number === slot_number) || { slot_number, empty: true }
  })

  return (
    <div className="space-y-8 max-w-[1200px] mx-auto pb-12">
      <ArchitecturalPageHeader
        eyebrow="Mobile Placements"
        title="Manage Ad Slots"
        description="Configure the 4 promotional slots displayed on the mobile application home screen."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {adSlots.map((slot) => (
          <AdSlotClient key={slot.slot_number} slot={slot} />
        ))}
      </div>
    </div>
  )
}
