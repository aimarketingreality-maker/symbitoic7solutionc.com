'use client'

import Link from 'next/link'
import { DollarSign, MessageSquare } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface PricingTier {
  title: string
  range: string
  duration: string
  services: string[]
  color: string
  bgColor: string
}

interface PricingGuideProps {
  tiers: PricingTier[]
}

export default function PricingGuide({ tiers }: PricingGuideProps) {
  return (
    <section className="section bg-neutral-50">
      <div className="container-custom">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="mb-4">
            <span className="badge-premium px-3 py-1 rounded-full text-sm font-medium bg-premium-100 text-premium-700">
              Transparent Pricing
            </span>
          </div>
          <h2 className="text-3xl lg:text-4xl font-bold text-neutral-900 mb-4">
            Investment Guide
          </h2>
          <p className="text-lg text-neutral-600">
            Value-based pricing focused on delivering measurable ROI for your business.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {tiers.map((tier, index) => (
            <Card key={index} className="text-center">
              <CardHeader>
                <div className={`w-16 h-16 rounded-lg ${tier.bgColor} flex items-center justify-center mx-auto mb-4`}>
                  <DollarSign className={`h-8 w-8 ${tier.color}`} />
                </div>
                <CardTitle className="text-xl font-semibold text-neutral-900">
                  {tier.title}
                </CardTitle>
                <div className="text-2xl font-bold text-deep-trust-600">
                  {tier.range}
                </div>
                <div className="text-sm text-neutral-600">{tier.duration}</div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 mb-6">
                  {tier.services.map((service, i) => (
                    <div key={i} className="text-sm text-neutral-600">{service}</div>
                  ))}
                </div>
                <Link href="/contact">
                  <Button className={`w-full bg-gradient-to-r ${tier.color.replace('text-', 'from-')} to-${tier.color.replace('text-', '').replace('600', '700')} hover:opacity-90`}>
                    Get Quote
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="mt-12 text-center max-w-3xl mx-auto">
          <p className="text-neutral-600 mb-4">
            All projects include comprehensive documentation, training, and post-implementation support.
            Custom pricing available for enterprise engagements.
          </p>
          <Link href="/contact">
            <Button variant="outline" className="btn-outline">
              <MessageSquare className="mr-2 h-4 w-4" />
              Discuss Custom Pricing
            </Button>
          </Link>
        </div>
      </div>
    </section>
  )
}