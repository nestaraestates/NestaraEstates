import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Join as a Professional - Grow Your Real Estate & Construction Business',
  description: 'Register as a verified builder, interior designer, contractor, or transporter on Nestara Estates. Get high-intent client requests and showcase your portfolio.',
  keywords: [
    'join as professional',
    'contractor registration',
    'interior designer leads',
    'builder partnership',
    'transporter registration',
    'Nestara Estates'
  ],
  alternates: {
    canonical: '/join-professional',
  },
  openGraph: {
    title: 'Join as a Professional - Nestara Estates',
    description: 'Register as a verified builder, interior designer, contractor, or transporter on Nestara Estates.',
    url: 'https://nestaraestates.com/join-professional',
    type: 'website',
  },
}

export default function JoinProfessionalLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <>{children}</>
}
