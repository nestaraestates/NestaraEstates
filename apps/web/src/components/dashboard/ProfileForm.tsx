'use client'

import { useState } from 'react'
import { CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { updateProfile } from '@/app/dashboard/profile/actions'
import { ArchitecturalPanel } from '@/components/design-system/ArchitecturalSurface'

interface ProfileData {
  id: string
  account_id?: string | null
  email?: string | null
  role?: string | null
  verification_status?: string | null
  full_name?: string | null
  phone?: string | null
  phone_number?: string | null
  address?: string | null
}

export function ProfileForm({ profile }: { profile: ProfileData }) {
  const [isEditing, setIsEditing] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    full_name: profile.full_name || '',
    phone: profile.phone || profile.phone_number || '',
    address: profile.address || '',
  })

  const handleSave = async () => {
    setIsLoading(true)
    const result = await updateProfile({
      id: profile.id,
      full_name: formData.full_name,
      phone: formData.phone,
      address: formData.address,
    })
    setIsLoading(false)
    if (result.success) {
      setIsEditing(false)
    } else {
      alert('Failed to update profile: ' + result.error)
    }
  }

  return (
    <ArchitecturalPanel elevation="1" className="overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between pb-4 border-b border-surface-100 dark:border-surface-800">
        <div>
          <CardTitle className="text-lg font-bold">Account Details</CardTitle>
          <CardDescription>Manage your personal information and contact details.</CardDescription>
        </div>
        <Button
          variant={isEditing ? 'outline' : 'default'}
          onClick={() => setIsEditing((prev) => !prev)}
          className={
            !isEditing
              ? 'bg-brand-600 hover:bg-brand-700 text-white rounded-xl font-bold'
              : 'rounded-xl'
          }
        >
          {isEditing ? 'Cancel' : 'Edit Profile'}
        </Button>
      </CardHeader>
      <CardContent className="space-y-6 pt-6">
        {/* Read-only system fields */}
        <div className="grid md:grid-cols-2 gap-4 p-4 bg-surface-50 dark:bg-surface-950 rounded-xl border border-surface-200/80 dark:border-surface-800">
          <div>
            <div className="text-[11px] font-bold text-surface-500 uppercase tracking-wider mb-1">
              Account ID
            </div>
            <div className="font-mono text-surface-900 dark:text-white font-semibold">
              {profile?.account_id || 'PENDING'}
            </div>
          </div>
          <div>
            <div className="text-[11px] font-bold text-surface-500 uppercase tracking-wider mb-1">
              Email
            </div>
            <div className="text-surface-900 dark:text-white font-medium break-all">
              {profile?.email}
            </div>
          </div>
          <div>
            <div className="text-[11px] font-bold text-surface-500 uppercase tracking-wider mb-1">
              Role
            </div>
            <div className="text-surface-900 dark:text-white font-medium capitalize">
              {String(profile?.role || 'BUYER').toLowerCase()}
            </div>
          </div>
          <div>
            <div className="text-[11px] font-bold text-surface-500 uppercase tracking-wider mb-1">
              Verification Status
            </div>
            <div
              className={`font-bold ${
                profile?.verification_status === 'VERIFIED'
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-surface-600 dark:text-surface-400'
              }`}
            >
              {profile?.verification_status || 'UNVERIFIED'}
            </div>
          </div>
        </div>

        {/* Editable fields */}
        <div className="flex flex-col gap-y-4 w-full bg-surface-50/70 dark:bg-surface-950/60 p-5 rounded-xl border border-surface-200/80 dark:border-surface-800">
          <div className="space-y-1.5">
            <Label className="text-[11px] font-bold text-surface-500 uppercase tracking-wider">
              Full Name
            </Label>
            {isEditing ? (
              <Input
                value={formData.full_name}
                onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                placeholder="John Doe"
                className="rounded-xl bg-white dark:bg-surface-900"
              />
            ) : (
              <div className="text-base font-medium text-surface-900 dark:text-white">
                {formData.full_name || <span className="text-surface-400 italic">Not provided</span>}
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <Label className="text-[11px] font-bold text-surface-500 uppercase tracking-wider">
              Phone Number
            </Label>
            {isEditing ? (
              <Input
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="+91 90000 00000"
                className="rounded-xl bg-white dark:bg-surface-900"
              />
            ) : (
              <div className="text-base font-medium text-surface-900 dark:text-white">
                {formData.phone || <span className="text-surface-400 italic">Not provided</span>}
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <Label className="text-[11px] font-bold text-surface-500 uppercase tracking-wider">
              Saved Address
            </Label>
            {isEditing ? (
              <textarea
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                placeholder="Your full residential or office address..."
                className="w-full flex min-h-[84px] rounded-xl border border-surface-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500 dark:border-surface-800 dark:bg-surface-900 dark:text-white"
              />
            ) : (
              <div className="text-base font-medium text-surface-900 dark:text-white">
                {formData.address || <span className="text-surface-400 italic">Not provided</span>}
              </div>
            )}
          </div>
        </div>

        {isEditing && (
          <div className="pt-4 border-t border-surface-100 dark:border-surface-800 flex justify-end">
            <Button
              onClick={handleSave}
              disabled={isLoading}
              className="bg-brand-600 hover:bg-brand-700 text-white font-bold px-8 rounded-xl"
            >
              {isLoading ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        )}
      </CardContent>
    </ArchitecturalPanel>
  )
}
