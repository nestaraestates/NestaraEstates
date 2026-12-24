import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'List Your Property',
  description: 'Submit your Bengaluru plot, land, villa, or residential property for listing and Nestara verification.',
}

export default function ListPropertyLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
