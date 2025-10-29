'use client'

import Link from 'next/link'
import { CheckCircle, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'

export default function ServiceComparison() {
  return (
    <section className="section bg-neutral-50">
      <div className="container-custom">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <h2 className="text-3xl lg:text-4xl font-bold text-neutral-900 mb-4">
            Why Choose Our Services Over Marketplaces?
          </h2>
          <p className="text-lg text-neutral-600">
            15 years of proven expertise delivers value that freelance platforms cannot match.
          </p>
        </div>

        <div className="max-w-5xl mx-auto">
          <Card className="shadow-lg">
            <CardContent className="p-8">
              <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <div className="text-center">
                    <h3 className="text-xl font-bold text-premium-600 mb-4">Symbiotic7 Solutions</h3>
                    <div className="space-y-3">
                      {[
                        '15 years proven track record',
                        'Dedicated expert team',
                        'Quality assurance guaranteed',
                        'Comprehensive project management',
                        'Long-term partnership approach',
                        'Risk mitigation and support',
                        'Proven methodologies',
                        '98% client satisfaction'
                      ].map((item, i) => (
                        <div key={i} className="flex items-center space-x-3">
                          <CheckCircle className="h-5 w-5 text-success-500 flex-shrink-0" />
                          <span className="text-sm text-neutral-700">{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="text-center">
                    <h3 className="text-xl font-bold text-neutral-500 mb-4">Freelance Marketplaces</h3>
                    <div className="space-y-3">
                      {[
                        'Inconsistent quality and experience',
                        'Individual contractors only',
                        'No quality guarantees',
                        'Self-managed projects',
                        'Transaction-based relationships',
                        'Limited post-project support',
                        'Unproven methodologies',
                        'Variable reliability and communication'
                      ].map((item, i) => (
                        <div key={i} className="flex items-center space-x-3">
                          <div className="h-5 w-5 rounded-full border-2 border-error-300 flex items-center justify-center flex-shrink-0">
                            <span className="text-xs text-error-500">×</span>
                          </div>
                          <span className="text-sm text-neutral-700">{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-8 p-6 bg-gradient-to-r from-deep-trust-50 to-innovation-50 rounded-lg">
                <div className="text-center">
                  <div className="text-2xl font-bold text-deep-trust-600 mb-2">
                    The Value of Experience
                  </div>
                  <p className="text-neutral-600 mb-4">
                    Our 15 years of experience means we avoid common pitfalls, accelerate implementation,
                    and deliver proven results that save you time and money.
                  </p>
                  <Link href="/contact">
                    <Button className="btn-primary">
                      Experience the Difference
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  )
}