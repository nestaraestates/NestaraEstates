/**
 * Centralized Bengaluru public contact, legal, locality, and verification configuration.
 * Owner can update RERA registration, registered legal entity, office address,
 * and advisor profiles here without touching UI components.
 */

export const SITE_CONFIG = {
  brandName: 'Nestara Estates',
  tagline: 'Verified Plots, Land & Homes in Bengaluru',
  city: 'Bengaluru',
  state: 'Karnataka',
  country: 'India',
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || 'https://nestaraestates.com',

  contact: {
    primaryPhone: '+91 99011 17057',
    primaryPhoneHref: 'tel:+919901117057',
    secondaryPhone: '+91 79967 74541',
    secondaryPhoneHref: 'tel:+917996774541',
    whatsappDigits: '919901117057',
    whatsappDisplay: '+91 99011 17057',
    email: 'nestaraestates@gmail.com',
    emailHref: 'mailto:nestaraestates@gmail.com',
  },

  legal: {
    // Pending owner update: replace once legal entity, office address, and RERA registration are finalized.
    legalEntityName: 'Nestara Estates (Legal Entity Details Pending Update)',
    officeAddress: 'Bengaluru, Karnataka (Office address pending owner update)',
    reraStatus: 'PENDING' as const,
    reraNote:
      'Karnataka RERA registration pending — official registration number will be updated once issued.',
    privacyReviewNote:
      'Standard website privacy policy — pending formal owner legal review.',
  },

  credit: {
    label: 'Website by PawarClick',
    // Keep empty until PawarClick domain is live; set to e.g. 'https://pawarclick.com' to turn into a clickable link.
    url: '',
  },

  advisory: {
    deskName: 'Nestara Bengaluru Property Desk',
    languages: ['English', 'Kannada', 'Hindi'],
    responseExpectation: 'Direct phone & WhatsApp assistance',
    note: 'Connect directly with our Bengaluru advisory desk for site visits, document status checks, and locality guidance.',
  },

  localities: {
    primary: [
      {
        name: 'Whitefield',
        corridor: 'East Bengaluru',
        highlight: 'ITPL corridor, Metro Purple Line & residential enclaves',
      },
      {
        name: 'Sarjapur Road',
        corridor: 'South-East Bengaluru',
        highlight: 'ORR tech belt, villa communities & plotted developments',
      },
      {
        name: 'Electronic City',
        corridor: 'South Bengaluru',
        highlight: 'NICE Road access, Phase I/II campuses & Yellow Line',
      },
      {
        name: 'Hebbal',
        corridor: 'North Bengaluru',
        highlight: 'Outer Ring Road junction & Airport Expressway gateway',
      },
      {
        name: 'Devanahalli',
        corridor: 'North Growth Corridor',
        highlight: 'Kempegowda Airport belt, aerospace parks & plotted land',
      },
      {
        name: 'Hoskote',
        corridor: 'East Growth Corridor',
        highlight: 'STRR connectivity, industrial hub & investment plots',
      },
    ],
    secondary: [
      { name: 'KR Puram', corridor: 'East Bengaluru' },
      { name: 'Kolar Road', corridor: 'East Highway Corridor' },
    ],
  },

  budgetPresets: [
    { label: 'Under ₹75L', minPrice: '', maxPrice: '7500000' },
    { label: '₹75L – ₹1.5Cr', minPrice: '7500000', maxPrice: '15000000' },
    { label: '₹1.5Cr – ₹3Cr', minPrice: '15000000', maxPrice: '30000000' },
    { label: '₹3Cr+', minPrice: '30000000', maxPrice: '' },
  ],

  verificationChecklist: [
    {
      key: 'title_document',
      title: 'Title Deed & Mother Deed Chain',
      description: 'Review of registered sale deed continuity and ownership lineage.',
    },
    {
      key: 'encumbrances',
      title: 'Encumbrance Certificate (EC)',
      description: 'Check for existing mortgages, liens, or third-party claims.',
    },
    {
      key: 'identity_verification',
      title: 'Owner Identity & Authority',
      description: 'Cross-check seller government ID against title records.',
    },
    {
      key: 'tax_receipts',
      title: 'Khata, Conversion & Tax Receipts',
      description: 'Review of BBMP/BMRDA/Panchayat Khata, DC conversion, and up-to-date tax receipts.',
    },
    {
      key: 'physical_inspection',
      title: 'On-Site Physical Verification',
      description: 'Field visit confirming boundary access, road width, and listed photographs.',
    },
    {
      key: 'rera_approval',
      title: 'RERA & Layout Approval Review',
      description: 'Check applicable Karnataka RERA and local planning sanction status.',
    },
  ],
} as const

export function buildWhatsAppUrl(message?: string): string {
  const defaultMsg =
    'Hello Nestara Estates, I would like assistance with verified properties in Bengaluru.'
  const text = encodeURIComponent(message || defaultMsg)
  return `https://wa.me/${SITE_CONFIG.contact.whatsappDigits}?text=${text}`
}
