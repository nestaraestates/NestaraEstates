import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Build Your Home - Construction, Renovation & Material Estimation',
  description: 'Plan, budget, and manage your custom home construction or renovation. Connect with verified builders, architects, and contractors on Nestara Estates.',
  keywords: [
    'build home',
    'home construction services',
    'house renovation',
    'construction cost estimation',
    'hire building contractor',
    'Nestara Estates'
  ],
  alternates: {
    canonical: '/build-your-home',
  },
  openGraph: {
    title: 'Build Your Home - Construction, Renovation & Material Estimation',
    description: 'Plan, budget, and manage your custom home construction or renovation on Nestara Estates.',
    url: 'https://nestaraestates.com/build-your-home',
    type: 'website',
  },
}

export default function BuildYourHomeLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <>{children}</>
}
