'use client'

import { useState } from 'react'
import Link from 'next/link'
import { CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { updateProfile } from '@/app/dashboard/profile/actions'
import { ArchitecturalPanel } from '@/components/design-system/ArchitecturalSurface'
import { CheckCircle2, Clock, ShieldCheck } from 'lucide-react'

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

export function ProfileForm({
  profile,
  authFullName = '',
  authEmail = '',
}: {
  profile: ProfileData
  authFullName?: string
  authEmail?: string
}) {
  const resolvedName = (profile.full_name || authFullName || '').trim()
  const resolvedEmail = profile.email || authEmail || ''

  const [isEditing, setIsEditing] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    full_name: resolvedName,
    phone: profile.phone || profile.phone_number || '',
    address: profile.address || '',
  })

  const isPhoneSet = Boolean(formData.phone.trim())
  const isAddressSet = Boolean(formData.address.trim())
  const isNameSet = Boolean(formData.full_name.trim())
  const isVerifiedAccount = profile?.verification_status === 'VERIFIED'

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
    <div className="space-y-5">
      {/* Completion & Verification Guidance */}
      <ArchitecturalPanel
        elevation="1"
        className="p-5 bg-surface-50/90 dark:bg-surface-900/80 border border-surface-200 dark:border-surface-800"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-brand-600 dark:text-brand-400 shrink-0" />
            <h2 className="text-sm font-bold text-surface-900 dark:text-white">
              Profile Completion &amp; Verification Guidance
            </h2>
          </div>
          <Link
            href="/verification"
            className="text-xs font-semibold text-brand-700 hover:underline dark:text-brand-300"
          >
            How verification works &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
          <div className="flex items-center gap-2 rounded-xl bg-white dark:bg-surface-950 px-3 py-2 border border-surface-200/80 dark:border-surface-800">
            {isNameSet ? (
              <CheckCircle2 className="h-4 w-4 text-brand-600 shrink-0" />
            ) : (
              <Clock className="h-4 w-4 text-brass-600 shrink-0" />
            )}
            <span className="font-medium text-surface-700 dark:text-surface-300">
              Name: {isNameSet ? formData.full_name : 'Add your full name'}
            </span>
          </div>
          <div className="flex items-center gap-2 rounded-xl bg-white dark:bg-surface-950 px-3 py-2 border border-surface-200/80 dark:border-surface-800">
            {isPhoneSet ? (
              <CheckCircle2 className="h-4 w-4 text-brand-600 shrink-0" />
            ) : (
              <Clock className="h-4 w-4 text-brass-600 shrink-0" />
            )}
            <span className="font-medium text-surface-700 dark:text-surface-300">
              Phone: {isPhoneSet ? 'Added' : 'Add phone for site visits'}
            </span>
          </div>
          <div className="flex items-center gap-2 rounded-xl bg-white dark:bg-surface-950 px-3 py-2 border border-surface-200/80 dark:border-surface-800">
            {isVerifiedAccount ? (
              <CheckCircle2 className="h-4 w-4 text-brand-600 shrink-0" />
            ) : (
              <Clock className="h-4 w-4 text-brass-600 shrink-0" />
            )}
            <span className="font-medium text-surface-700 dark:text-surface-300">
              Account: {isVerifiedAccount ? 'Verified' : 'Standard (Unverified)'}
            </span>
          </div>
        </div>

        {(!isPhoneSet || !isAddressSet) && !isEditing && (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-surface-600 dark:text-surface-400">
            <span>Complete your phone number and address so enquiries prefill automatically.</span>
            <button
              type="button"
              onClick={() => setIsEditing(true)}
              className="font-semibold text-brand-700 hover:underline dark:text-brand-300"
            >
              Complete Profile
            </button>
          </div>
        )}
      </ArchitecturalPanel>

      <ArchitecturalPanel elevation="1" className="overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between gap-4 border-b border-surface-100 dark:border-surface-800 px-5 sm:px-6 py-5">
          <div className="min-w-0">
            <CardTitle className="text-lg font-bold text-surface-900 dark:text-white">
              Account Details
            </CardTitle>
            <CardDescription className="mt-0.5">
              Manage your personal information and contact details.
            </CardDescription>
          </div>
          <Button
            variant={isEditing ? 'outline' : 'default'}
            onClick={() => setIsEditing((prev) => !prev)}
            className={
              !isEditing
                ? 'bg-brand-600 hover:bg-brand-700 text-white rounded-xl font-semibold shrink-0'
                : 'rounded-xl shrink-0'
            }
          >
            {isEditing ? 'Cancel' : 'Edit Profile'}
          </Button>
        </CardHeader>

        <CardContent className="space-y-5 p-5 sm:p-6">
          {/* Read-only system fields */}
          <div className="grid md:grid-cols-2 gap-4 p-4 bg-surface-50 dark:bg-surface-950 rounded-xl border border-surface-200/80 dark:border-surface-800">
            <div>
              <div className="text-[11px] font-bold text-surface-500 uppercase tracking-wider mb-1">
                Account ID
              </div>
              <div className="font-mono text-sm text-surface-900 dark:text-white font-semibold">
                {profile?.account_id || 'PENDING'}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-bold text-surface-500 uppercase tracking-wider mb-1">
                Email
              </div>
              <div className="text-sm text-surface-900 dark:text-white font-medium break-all">
                {resolvedEmail || 'Not available'}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-bold text-surface-500 uppercase tracking-wider mb-1">
                Role
              </div>
              <div className="text-sm text-surface-900 dark:text-white font-medium capitalize">
                {String(profile?.role || 'BUYER').toLowerCase()}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-bold text-surface-500 uppercase tracking-wider mb-1">
                Verification Status
              </div>
              <div
                className={`text-sm font-bold ${
                  isVerifiedAccount
                    ? 'text-brand-600 dark:text-brand-400'
                    : 'text-brass-700 dark:text-brass-300'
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
                  placeholder="Your full name"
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
                className="bg-brand-600 hover:bg-brand-700 text-white font-semibold px-8 rounded-xl"
              >
                {isLoading ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          )}
        </CardContent>
      </ArchitecturalPanel>
    </div>
  )
}
