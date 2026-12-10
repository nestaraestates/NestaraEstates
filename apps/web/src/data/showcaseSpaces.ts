export interface ArchitecturalRoomZone {
  id: string
  label: string
  focus: string
  color: string
}

export interface ArchitecturalHighlight {
  id: string
  tag: string
  title: string
  summary: string
  ctaLabel: string
  ctaHref: string
}

export interface ConceptualTowerZone {
  level: number
  zoneCode: string
  title: string
  elevationFocus: string
  spatialNote: string
  highlights: ArchitecturalHighlight[]
  roomZones: ArchitecturalRoomZone[]
}

export interface BuildStage {
  id: string
  step: string
  title: string
  subtitle: string
  detail: string
  progressThreshold: number
}

/**
 * Conceptual architectural zoning for the homepage interactive study.
 * Strictly illustrative architectural typology — never presented as a specific real-world listing or fabricated price.
 */
export const ARCHITECTURAL_ZONES: ConceptualTowerZone[] = [
  {
    level: 18,
    zoneCode: 'Crown',
    title: 'Crown Zone · Sky-Level Architecture',
    elevationFocus: 'Unobstructed Horizon & Double-Height Glazing',
    spatialNote: 'Conceptual upper-tier massing demonstrating panoramic daylight orientation and private roof decks.',
    highlights: [
      {
        id: 'crown-sky',
        tag: 'Architectural Concept',
        title: 'Panoramic Corner Living',
        summary: '270° low-E glass envelope engineered for cross-ventilation and sunset light.',
        ctaLabel: 'Explore Verified Homes',
        ctaHref: '/buy',
      },
      {
        id: 'crown-deck',
        tag: 'Spatial Planning',
        title: 'Cantilevered Terrace Study',
        summary: 'Wrap-around outdoor deck integrated cleanly with indoor dining and lounge zones.',
        ctaLabel: 'Browse Commercial & Luxury',
        ctaHref: '/commercial',
      },
    ],
    roomZones: [
      { id: 'living', label: 'Living & Lounge Zone', focus: 'Dual-aspect glazing & dining flow', color: '#10b981' },
      { id: 'kitchen', label: 'Island Kitchen Zone', focus: 'Open service core & utility', color: '#f59e0b' },
      { id: 'master', label: 'Primary Suite Wing', focus: 'Corner privacy & walk-in bath', color: '#38bdf8' },
      { id: 'terrace', label: 'Wrap Sky Terrace', focus: 'Acoustic glass balustrade', color: '#a78bfa' },
    ],
  },
  {
    level: 14,
    zoneCode: 'Upper',
    title: 'Upper Zone · Horizon Residences Concept',
    elevationFocus: 'Above-Canopy Elevation & Cross Breeze',
    spatialNote: 'Demonstrates typical high-rise corner spatial efficiency and daylight zoning.',
    highlights: [
      {
        id: 'upper-corner',
        tag: 'Architectural Concept',
        title: 'Corner Floor-Plate Layout',
        summary: 'Separates social living areas cleanly from private bedroom wings.',
        ctaLabel: 'Search Buy Listings',
        ctaHref: '/buy',
      },
      {
        id: 'upper-rent',
        tag: 'Platform Discovery',
        title: 'Flexible Rental Exploration',
        summary: 'Discover verified apartments available for rent across prime neighborhoods.',
        ctaLabel: 'Search Rental Homes',
        ctaHref: '/rent',
      },
    ],
    roomZones: [
      { id: 'living', label: 'Living & Dining', focus: 'Central social gathering axis', color: '#10b981' },
      { id: 'kitchen', label: 'Modular Kitchen', focus: 'Open-plan prep & breakfast bar', color: '#f59e0b' },
      { id: 'master', label: 'Master Bedroom Suite', focus: 'Quiet acoustic corner wing', color: '#38bdf8' },
      { id: 'terrace', label: 'Cantilevered Deck', focus: 'Shaded outdoor sit-out', color: '#a78bfa' },
    ],
  },
  {
    level: 10,
    zoneCode: 'Mid',
    title: 'Mid-Rise Zone · Balanced Urban Living',
    elevationFocus: 'Courtyard Sightlines & Acoustic Buffer',
    spatialNote: 'Mid-elevation zone balancing skyline vistas with direct visual connection to podium greenery.',
    highlights: [
      {
        id: 'mid-atrium',
        tag: 'Architectural Concept',
        title: 'Balanced Daylight Plate',
        summary: 'Deep recessed balconies shield glazing from midday glare while framing courtyard views.',
        ctaLabel: 'Compare Verified Properties',
        ctaHref: '/compare',
      },
      {
        id: 'mid-tools',
        tag: 'Planning Tools',
        title: 'Financial & Area Calculators',
        summary: 'Estimate EMI, Rent vs. Buy, ROI, and area conversions before shortlisting.',
        ctaLabel: 'Open Planning Tools',
        ctaHref: '/tools',
      },
    ],
    roomZones: [
      { id: 'living', label: 'Sunlit Living Room', focus: 'Direct balcony extension', color: '#10b981' },
      { id: 'kitchen', label: 'Gourmet Kitchen', focus: 'Compact ergonomic triangle', color: '#f59e0b' },
      { id: 'master', label: 'Primary Bedroom', focus: 'Dedicated wardrobe niche', color: '#38bdf8' },
      { id: 'terrace', label: 'Courtyard Balcony', focus: 'Integrated planter edge', color: '#a78bfa' },
    ],
  },
  {
    level: 6,
    zoneCode: 'Podium',
    title: 'Podium Zone · Garden & Pool Level Concept',
    elevationFocus: 'Direct Landscape & Amenity Connection',
    spatialNote: 'Lower-tower terrace concept linking indoor living spaces directly to landscaped podium decks.',
    highlights: [
      {
        id: 'podium-garden',
        tag: 'Architectural Concept',
        title: 'Garden-Edge Terrace Flow',
        summary: 'Extended podium decks blur the boundary between interior lounges and landscaped courtyards.',
        ctaLabel: 'Explore Verified Listings',
        ctaHref: '/buy',
      },
      {
        id: 'podium-build',
        tag: 'Custom Construction',
        title: 'Build on Your Own Plot',
        summary: 'Work with verified architects and contractors on Nestara to design a custom residence.',
        ctaLabel: 'Build Your Home',
        ctaHref: '/build-your-home',
      },
    ],
    roomZones: [
      { id: 'living', label: 'Garden-Facing Living', focus: 'Seamless indoor-outdoor threshold', color: '#10b981' },
      { id: 'kitchen', label: 'Island Kitchen', focus: 'Direct dining & terrace access', color: '#f59e0b' },
      { id: 'master', label: 'Master Suite', focus: 'Private retreat with garden light', color: '#38bdf8' },
      { id: 'terrace', label: 'Podium Terrace', focus: 'Landscaped perimeter lounge', color: '#a78bfa' },
    ],
  },
]

export const BUILD_STAGES: BuildStage[] = [
  {
    id: 'plot',
    step: '01',
    title: 'Verified Plot & Site Survey',
    subtitle: 'Legal Title + Soil & Elevation Mapping',
    detail: 'Every project starts with verified land boundaries, orientation analysis, and transparent cost clarity.',
    progressThreshold: 0.15,
  },
  {
    id: 'foundation',
    step: '02',
    title: 'Precision RCC Foundation & Core',
    subtitle: 'Structural Engineering & Plinth Grid',
    detail: 'Connect with verified structural engineers and contractors through Nestara Pro before pouring concrete.',
    progressThreshold: 0.42,
  },
  {
    id: 'structure',
    step: '03',
    title: 'Cantilevered Slabs & Glass Envelope',
    subtitle: 'Double-Height Framing & Thermal Glazing',
    detail: 'Watch architectural volumes take shape—floor by floor, balcony by balcony—in real time.',
    progressThreshold: 0.72,
  },
  {
    id: 'finished',
    step: '04',
    title: 'Handover-Ready Luxury Residence',
    subtitle: 'Warm Cove Lighting, Landscaping & Move-In',
    detail: 'From raw plot to keys in hand—verified professionals, clear milestones, zero hidden surprises.',
    progressThreshold: 0.92,
  },
]
