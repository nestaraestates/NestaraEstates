import type { Metadata } from 'next'
import { Mail, Phone, MapPin, Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  ArchitecturalPanel,
  ArchitecturalSectionHeader,
} from '@/components/design-system/ArchitecturalSurface'

export const metadata: Metadata = {
  title: 'Contact Us - Real Estate Support & Inquiries',
  description: 'Get in touch with the Nestara Estates team. Reach us for property buying, selling, legal verification, or professional partnership questions.',
  keywords: [
    'contact Nestara Estates',
    'real estate support',
    'property inquiries India',
    'customer care'
  ],
  alternates: {
    canonical: '/contact',
  },
}

export default function ContactPage() {
  return (
    <div className="container mx-auto px-4 py-10 max-w-6xl space-y-12">
      <ArchitecturalSectionHeader
        eyebrow="Support & Advisory"
        title="Get in Touch"
        description="Have a question about a property, verification, or our services? Our team is here to help."
        align="center"
      />

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Contact Info */}
        <div className="lg:col-span-1 space-y-6">
          <ArchitecturalPanel elevation="2" tone="dark" className="p-6 sm:p-8">
            <h3 className="text-xl font-bold text-white mb-6">Contact Information</h3>
            
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="bg-white dark:bg-zinc-900 p-3 rounded-full text-amber-600 shadow-sm">
                  <Phone className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-zinc-400 uppercase tracking-wider mb-1">Phone / WhatsApp</p>
                  <p className="text-white font-medium">+91 99011 17057<br/>+91 79967 74541</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="bg-white/10 p-3 rounded-full text-emerald-400">
                  <Mail className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-zinc-400 uppercase tracking-wider mb-1">Email</p>
                  <p className="text-white font-medium">nestaraestates@gmail.com<br/>vineethbpawar@gmail.com</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="bg-white/10 p-3 rounded-full text-emerald-400">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-zinc-400 uppercase tracking-wider mb-1">Head Office</p>
                  <p className="text-white font-medium">
                    -
                  </p>
                </div>
              </div>
            </div>
          </ArchitecturalPanel>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-2">
          <ArchitecturalPanel elevation="2" className="p-6 md:p-10">
            <h2 className="text-2xl font-bold mb-6 text-zinc-900 dark:text-white">Send us a Message</h2>
            <form className="space-y-6">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">Full Name</label>
                  <Input placeholder="John Doe" className="bg-zinc-50 dark:bg-zinc-900" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">Phone Number</label>
                  <Input placeholder="+91 90000 00000" className="bg-zinc-50 dark:bg-zinc-900" />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">Email Address</label>
                <Input type="email" placeholder="john@example.com" className="bg-zinc-50 dark:bg-zinc-900" />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">Subject</label>
                <Input placeholder="How can we help you?" className="bg-zinc-50 dark:bg-zinc-900" />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-zinc-700 dark:text-zinc-300">Message</label>
                <textarea 
                  className="w-full min-h-[150px] rounded-md border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-white"
                  placeholder="Type your message here..."
                ></textarea>
              </div>

              <Button className="w-full md:w-auto bg-brand-600 hover:bg-brand-700 text-white font-bold px-8 h-12 rounded-xl">
                <Send className="mr-2 h-4 w-4" /> Send Message
              </Button>
            </form>
          </ArchitecturalPanel>
        </div>
      </div>
    </div>
  )
}
