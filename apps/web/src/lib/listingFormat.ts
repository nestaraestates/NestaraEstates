/**
 * Pure presentation-layer formatting helpers for live property records.
 * Never mutates database values or alters verification business logic.
 */

export function formatDisplayTitle(title: string | null | undefined): string {
  if (!title) return 'Untitled Property'
  return title
    .trim()
    .replace(/\b(\d+(?:\.\d+)?)\s*acrs?\b/gi, '$1 Acres')
    .replace(/\bJD\s+conversation\b/gi, 'JD Conversion')
    .replace(/\s+,/g, ',')
    .replace(/\s{2,}/g, ' ')
}

export function formatDisplayLocation(
  location: string | null | undefined,
  city: string | null | undefined
): string {
  const rawLoc = (location || '').includes('|')
    ? (location || '').split('|')[1]
    : location || ''

  const cleanLoc = rawLoc
    .replace(/\s+,/g, ',')
    .replace(/,(\S)/g, ', $1')
    .replace(/\s{2,}/g, ' ')
    .trim()
    .replace(/,+$/, '')

  const cleanCity = (city || '')
    .replace(/\s+,/g, ',')
    .replace(/\s{2,}/g, ' ')
    .trim()

  if (!cleanLoc) return cleanCity || 'Bengaluru'
  if (!cleanCity) return cleanLoc

  if (
    cleanLoc.toLowerCase() === cleanCity.toLowerCase() ||
    cleanLoc.toLowerCase().endsWith(cleanCity.toLowerCase())
  ) {
    return cleanLoc
  }

  return `${cleanLoc}, ${cleanCity}`
}

export function resolveEffectiveVerification(property: {
  is_verified?: boolean | null
  verification_status?: string | null
  verification_checks?: Record<string, unknown> | null
}): { isVerified: boolean; statusLabel: 'Verified' | 'Verification Pending' } {
  const baseVerified =
    Boolean(property.is_verified) || property.verification_status === 'VERIFIED'

  if (!baseVerified) {
    return { isVerified: false, statusLabel: 'Verification Pending' }
  }

  // If individual checks exist and any check is Pending/Rejected/Unverified, display Pending consistently
  if (
    property.verification_checks &&
    typeof property.verification_checks === 'object' &&
    Object.keys(property.verification_checks).length > 0
  ) {
    const hasIncompleteCheck = Object.values(property.verification_checks).some((val) => {
      const normalized = String(val ?? '').trim().toLowerCase()
      return normalized !== 'verified' && normalized !== 'passed' && normalized !== 'true'
    })
    if (hasIncompleteCheck) {
      return { isVerified: false, statusLabel: 'Verification Pending' }
    }
  }

  return { isVerified: true, statusLabel: 'Verified' }
}

export function extractDisplayAreaSqft(
  areaSqft: number | null | undefined,
  title?: string | null
): { sqft: number; isEstimatedFromTitle: boolean; customLabel?: string } {
  const numericArea = Number(areaSqft) || 0
  if (numericArea > 0) {
    return { sqft: numericArea, isEstimatedFromTitle: false }
  }

  if (title) {
    const acreMatch = title.match(/(\d+(?:\.\d+)?)\s*(?:acres?|acrs?|acre)\b/i)
    if (acreMatch) {
      const acres = parseFloat(acreMatch[1])
      if (!isNaN(acres) && acres > 0) {
        return {
          sqft: Math.round(acres * 43560),
          isEstimatedFromTitle: true,
          customLabel: `${acres.toLocaleString('en-IN', { maximumFractionDigits: 2 })} Acres`,
        }
      }
    }

    const sqftMatch = title.match(/(\d[\d,]*)\s*(?:sq\.?\s*ft|sqft|sft)\b/i)
    if (sqftMatch) {
      const parsed = parseInt(sqftMatch[1].replace(/,/g, ''), 10)
      if (!isNaN(parsed) && parsed > 0) {
        return {
          sqft: parsed,
          isEstimatedFromTitle: true,
        }
      }
    }
  }

  return { sqft: 0, isEstimatedFromTitle: false }
}
