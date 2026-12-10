import { createClient } from '@/utils/supabase/server'
import { redirect } from 'next/navigation'
import { updateProperty } from './actions'
import { Button } from '@/components/ui/button'
import { CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  ArchitecturalPanel,
  ArchitecturalSectionHeader,
} from '@/components/design-system/ArchitecturalSurface'

export default async function EditPropertyPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const resolvedParams = await params
  const { id } = resolvedParams

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: property, error } = await supabase
    .from('properties')
    .select('*')
    .eq('id', id)
    .single()

  if (error || !property) {
    return <div className="container mx-auto py-12 text-center">Property not found.</div>
  }

  if (property.owner_id !== user.id) {
    return (
      <div className="container mx-auto py-12 text-center">
        You do not have permission to edit this property.
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-surface-50 dark:bg-surface-950 py-10 px-4">
      <div className="container mx-auto max-w-2xl">
        <ArchitecturalSectionHeader
          eyebrow="Property Management"
          title="Edit Listing"
          description="Update your property details and availability."
          className="mb-8"
        />

        <ArchitecturalPanel elevation="2" className="overflow-hidden">
          <CardHeader className="border-b border-surface-100 dark:border-surface-800 pb-5">
            <CardTitle className="text-xl font-extrabold">Basic Details</CardTitle>
            <CardDescription>Keep your information up to date to attract buyers.</CardDescription>
          </CardHeader>

          <form action={updateProperty as unknown as (formData: FormData) => Promise<void>}>
            <CardContent className="space-y-6 pt-6">
              <input type="hidden" name="property_id" value={property.id} />

              <div className="space-y-2">
                <Label>Property Title</Label>
                <Input name="title" defaultValue={property.title} required className="rounded-xl" />
              </div>

              <div className="space-y-2">
                <Label>Price (₹)</Label>
                <Input name="price" type="number" defaultValue={property.price} required className="rounded-xl" />
              </div>

              <div className="space-y-2">
                <Label>Status</Label>
                <select
                  name="status"
                  defaultValue={property.status}
                  className="flex h-10 w-full rounded-xl border border-surface-200 bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 dark:border-surface-800 dark:bg-surface-950"
                >
                  <option value="AVAILABLE">Available</option>
                  <option value="SOLD">Sold</option>
                  <option value="RENTED">Rented</option>
                  <option value="UNAVAILABLE">Unavailable / Draft</option>
                </select>
              </div>

              <div className="space-y-2">
                <Label>Property Description</Label>
                <textarea
                  name="description"
                  defaultValue={property.description || ''}
                  className="w-full flex min-h-[150px] rounded-xl border border-surface-200 bg-white px-3 py-2 text-sm dark:border-surface-800 dark:bg-surface-950"
                  required
                />
              </div>

              <Button type="submit" className="w-full h-11 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold">
                Save Changes
              </Button>
            </CardContent>
          </form>
        </ArchitecturalPanel>
      </div>
    </div>
  )
}
