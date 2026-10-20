import { MetadataRoute } from 'next'
import { createStaticClient } from '@/utils/supabase/static'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://nestaraestates.com'
  const supabase = createStaticClient()

  // Fetch all available verified properties
  const { data: properties } = await supabase
    .from('properties')
    .select('id, updated_at')
    .eq('status', 'AVAILABLE')
    .eq('verification_status', 'VERIFIED')

  const propertyUrls = (properties || []).map((property) => ({
    url: `${baseUrl}/property/${property.id}`,
    lastModified: new Date(property.updated_at),
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }))

  // Fetch all available professionals
  const { data: professionals } = await supabase
    .from('professional_profiles')
    .select('id, updated_at')
    .eq('is_available', true)

  const professionalUrls = (professionals || []).map((pro) => ({
    url: `${baseUrl}/professionals/${pro.id}`,
    lastModified: new Date(pro.updated_at || new Date()),
    changeFrequency: 'weekly' as const,
    priority: 0.7,
  }))

  const staticPages = [
    { path: '', priority: 1.0, changeFrequency: 'daily' as const },
    { path: '/buy', priority: 0.9, changeFrequency: 'daily' as const },
    { path: '/rent', priority: 0.9, changeFrequency: 'daily' as const },
    { path: '/commercial', priority: 0.9, changeFrequency: 'daily' as const },
    { path: '/professionals', priority: 0.9, changeFrequency: 'daily' as const },
    { path: '/build-your-home', priority: 0.8, changeFrequency: 'weekly' as const },
    { path: '/tools', priority: 0.8, changeFrequency: 'weekly' as const },
    { path: '/verification', priority: 0.7, changeFrequency: 'monthly' as const },
    { path: '/about', priority: 0.7, changeFrequency: 'monthly' as const },
    { path: '/contact', priority: 0.7, changeFrequency: 'monthly' as const },
    { path: '/downloads', priority: 0.6, changeFrequency: 'monthly' as const },
    { path: '/compare', priority: 0.6, changeFrequency: 'weekly' as const },
    { path: '/join-professional', priority: 0.6, changeFrequency: 'monthly' as const },
    { path: '/terms-and-conditions', priority: 0.4, changeFrequency: 'yearly' as const },
  ].map((page) => ({
    url: `${baseUrl}${page.path}`,
    lastModified: new Date(),
    changeFrequency: page.changeFrequency,
    priority: page.priority,
  }))

  return [
    ...staticPages,
    ...propertyUrls,
    ...professionalUrls,
  ]
}
