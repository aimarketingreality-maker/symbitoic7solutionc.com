'use client'

import Link from 'next/link'
import { ArrowRight, CheckCircle, Clock, DollarSign, ChevronDown, FileText } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useState } from 'react'

interface ServiceCardProps {
  service: {
    id: string
    category: string
    title: string
    description: string
    detailedDescription: string
    icon: any
    features: string[]
    benefits: string[]
    pricing: {
      range: string
      duration: string
    }
    color: string
    bgColor: string
    gradient: string
    bestFor: string
  }
}

export default function ServiceCard({ service }: ServiceCardProps) {
  const [isExpanded, setIsExpanded] = useState(false)

  return (
    <Card className="card-hover border-neutral-200 hover:border-deep-trust-300 transition-all duration-300 h-full">
      <CardHeader className="pb-4">
        <div className={`w-14 h-14 rounded-lg ${service.bgColor} flex items-center justify-center mb-4`}>
          <service.icon className={`h-7 w-7 ${service.color}`} />
        </div>
        <Badge className="mb-2 w-fit badge-primary">{service.category}</Badge>
        <CardTitle className="text-xl font-semibold text-neutral-900">
          {service.title}
        </CardTitle>
        <p className="text-neutral-600 text-sm leading-relaxed">
          {service.description}
        </p>
      </CardHeader>

      <CardContent className="pt-0">
        <div className="space-y-4">
          {/* Key Features */}
          <div>
            <h4 className="font-medium text-neutral-900 mb-2 text-sm">Key Features</h4>
            <div className="space-y-1">
              {service.features.slice(0, 3).map((feature, i) => (
                <div key={i} className="flex items-start space-x-2">
                  <CheckCircle className="h-4 w-4 text-success-500 mt-0.5 flex-shrink-0" />
                  <span className="text-xs text-neutral-600">{feature}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Pricing */}
          <div className="bg-neutral-50 rounded-lg p-3">
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm font-medium text-neutral-900">Investment</span>
              <DollarSign className="h-4 w-4 text-deep-trust-600" />
            </div>
            <div className="text-lg font-bold text-deep-trust-600">{service.pricing.range}</div>
            <div className="flex items-center text-xs text-neutral-600 mt-1">
              <Clock className="h-3 w-3 mr-1" />
              {service.pricing.duration}
            </div>
          </div>

          {/* Expand/Collapse */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsExpanded(!isExpanded)}
            className="w-full text-deep-trust-600 hover:text-deep-trust-700"
          >
            {isExpanded ? 'Show Less' : 'Show More'}
            <ChevronDown className={`ml-2 h-4 w-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
          </Button>

          {/* Expanded Content */}
          {isExpanded && (
            <div className="space-y-4 pt-4 border-t border-neutral-200 animate-fade-in-up">
              <div>
                <h4 className="font-medium text-neutral-900 mb-2 text-sm">Detailed Description</h4>
                <p className="text-xs text-neutral-600 leading-relaxed">
                  {service.detailedDescription}
                </p>
              </div>

              <div>
                <h4 className="font-medium text-neutral-900 mb-2 text-sm">Business Benefits</h4>
                <div className="space-y-1">
                  {service.benefits.slice(0, 3).map((benefit, i) => (
                    <div key={i} className="flex items-start space-x-2">
                      <CheckCircle className="h-3 w-3 text-premium-500 mt-0.5 flex-shrink-0" />
                      <span className="text-xs text-neutral-600">{benefit}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="font-medium text-neutral-900 mb-2 text-sm">Best For</h4>
                <p className="text-xs text-neutral-600">{service.bestFor}</p>
              </div>

              <div className="flex gap-2">
                <Link href={`/contact?service=${service.id}`} className="flex-1">
                  <Button size="sm" className={`w-full bg-gradient-to-r ${service.gradient} hover:opacity-90`}>
                    Get Quote
                  </Button>
                </Link>
                <Button size="sm" variant="outline" className="flex-1">
                  <FileText className="mr-1 h-3 w-3" />
                  Details
                </Button>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}