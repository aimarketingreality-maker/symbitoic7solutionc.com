'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Calendar,
  Users,
  BarChart3,
  Activity,
  CheckCircle2,
  Clock,
  Mail,
  Phone,
  Building,
  Target
} from 'lucide-react'
import { motion } from 'framer-motion'

interface ConsultationFormData {
  name: string
  email: string
  company: string
  phone: string
  industry: string
  challenge: string
  timeline: string
  budget: string
  message: string
}

const ConsultationForm = () => {
  const [formData, setFormData] = useState<ConsultationFormData>({
    name: '',
    email: '',
    company: '',
    phone: '',
    industry: '',
    challenge: '',
    timeline: '',
    budget: '',
    message: ''
  })

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000))
      setIsSubmitted(true)
    } catch (error) {
      console.error('Form submission error:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isSubmitted) {
    return (
      <Card className="card-featured bg-gradient-to-br from-success-50 to-innovation-50 border-success-200">
        <CardContent className="p-8 text-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.5 }}
          >
            <div className="w-16 h-16 bg-success-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-2xl font-bold text-neutral-900 mb-4">
              Consultation Request Received!
            </h3>
            <p className="text-neutral-600 mb-6">
              Thank you for your interest in working with Symbiotic7 Solutions.
              One of our senior consultants will contact you within 24 hours to schedule your free strategy session.
            </p>
            <div className="flex items-center justify-center space-x-6 text-sm text-neutral-600">
              <div className="flex items-center space-x-2">
                <Mail className="h-4 w-4 text-success-500" />
                <span>Confirmation sent to {formData.email}</span>
              </div>
              <div className="flex items-center space-x-2">
                <Clock className="h-4 w-4 text-success-500" />
                <span>Response within 24 hours</span>
              </div>
            </div>
          </motion.div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="grid lg:grid-cols-2 gap-8">
      {/* Form */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
      >
        <Card className="shadow-medium">
          <CardContent className="p-6">
            <h3 className="text-xl font-bold text-neutral-900 mb-6">
              Schedule Your Free Consultation
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="form-label">Full Name *</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                    className="form-input"
                    placeholder="John Smith"
                  />
                </div>
                <div>
                  <label className="form-label">Email Address *</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                    className="form-input"
                    placeholder="john@company.com"
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="form-label">Company Name *</label>
                  <input
                    type="text"
                    name="company"
                    value={formData.company}
                    onChange={handleInputChange}
                    required
                    className="form-input"
                    placeholder="Acme Corporation"
                  />
                </div>
                <div>
                  <label className="form-label">Phone Number</label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="form-input"
                    placeholder="+1 (555) 123-4567"
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="form-label">Industry *</label>
                  <select
                    name="industry"
                    value={formData.industry}
                    onChange={handleInputChange}
                    required
                    className="form-input"
                  >
                    <option value="">Select Industry</option>
                    <option value="manufacturing">Manufacturing</option>
                    <option value="healthcare">Healthcare</option>
                    <option value="financial-services">Financial Services</option>
                    <option value="retail">Retail & E-commerce</option>
                    <option value="technology">Technology</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="form-label">Project Timeline</label>
                  <select
                    name="timeline"
                    value={formData.timeline}
                    onChange={handleInputChange}
                    className="form-input"
                  >
                    <option value="">Select Timeline</option>
                    <option value="immediate">Immediate (0-3 months)</option>
                    <option value="short-term">Short-term (3-6 months)</option>
                    <option value="medium-term">Medium-term (6-12 months)</option>
                    <option value="long-term">Long-term (12+ months)</option>
                    <option value="exploring">Just Exploring</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="form-label">Primary Challenge *</label>
                <textarea
                  name="challenge"
                  value={formData.challenge}
                  onChange={handleInputChange}
                  required
                  rows={3}
                  className="form-input resize-none"
                  placeholder="Describe your main business challenge or opportunity..."
                />
              </div>

              <div>
                <label className="form-label">Additional Details</label>
                <textarea
                  name="message"
                  value={formData.message}
                  onChange={handleInputChange}
                  rows={3}
                  className="form-input resize-none"
                  placeholder="Any additional information or questions..."
                />
              </div>

              <div className="pt-4">
                <Button
                  type="submit"
                  size="lg"
                  className="btn-innovation w-full text-lg"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
                      Processing...
                    </>
                  ) : (
                    <>
                      Schedule Free Consultation
                      <Calendar className="ml-2 h-5 w-5" />
                    </>
                  )}
                </Button>
              </div>

              <div className="flex items-center justify-center space-x-6 text-sm text-neutral-600">
                <div className="flex items-center space-x-2">
                  <CheckCircle2 className="h-4 w-4 text-success-500" />
                  <span>No obligation</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle2 className="h-4 w-4 text-success-500" />
                  <span>Confidential</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle2 className="h-4 w-4 text-success-500" />
                  <span>24-hour response</span>
                </div>
              </div>
            </form>
          </CardContent>
        </Card>
      </motion.div>

      {/* Benefits */}
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="space-y-6"
      >
        <Card className="bg-gradient-to-br from-deep-trust-50 to-innovation-50 border-deep-trust-200">
          <CardContent className="p-6">
            <h3 className="text-xl font-bold text-neutral-900 mb-6">
              What You'll Receive
            </h3>
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <div className="w-8 h-8 bg-deep-trust-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Target className="h-4 w-4 text-deep-trust-600" />
                </div>
                <div>
                  <h4 className="font-semibold text-neutral-900 mb-1">
                    Custom Strategy Session
                  </h4>
                  <p className="text-sm text-neutral-600">
                    30-minute one-on-one consultation with senior AI consultants
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <div className="w-8 h-8 bg-innovation-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <BarChart3 className="h-4 w-4 text-innovation-600" />
                </div>
                <div>
                  <h4 className="font-semibold text-neutral-900 mb-1">
                    Free ROI Assessment
                  </h4>
                  <p className="text-sm text-neutral-600">
                    Preliminary analysis of potential ROI and business impact
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <div className="w-8 h-8 bg-premium-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Users className="h-4 w-4 text-premium-600" />
                </div>
                <div>
                  <h4 className="font-semibold text-neutral-900 mb-1">
                    Expert Team Matching
                  </h4>
                  <p className="text-sm text-neutral-600">
                    Connect with consultants specialized in your industry
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-3">
                <div className="w-8 h-8 bg-success-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Activity className="h-4 w-4 text-success-600" />
                </div>
                <div>
                  <h4 className="font-semibold text-neutral-900 mb-1">
                    Actionable Roadmap
                  </h4>
                  <p className="text-sm text-neutral-600">
                    High-level implementation plan and next steps
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-neutral-50 to-deep-trust-50 border-neutral-200">
          <CardContent className="p-6">
            <h3 className="text-xl font-bold text-neutral-900 mb-4">
              Why Choose Symbiotic7?
            </h3>
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <Badge className="badge-premium text-xs">15 Years</Badge>
                <span className="text-sm text-neutral-700">
                  Proven track record of success
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <Badge className="badge-primary text-xs">500+</Badge>
                <span className="text-sm text-neutral-700">
                  Projects completed across industries
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <Badge className="badge-innovation text-xs">95%</Badge>
                <span className="text-sm text-neutral-700">
                  Client satisfaction and success rate
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <Badge className="badge-success text-xs">$50M+</Badge>
                <span className="text-sm text-neutral-700">
                  ROI generated for our clients
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="text-center">
          <p className="text-sm text-neutral-600 mb-4">
            Prefer to talk immediately?
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button variant="outline" className="btn-outline">
              <Phone className="mr-2 h-4 w-4" />
              (555) 123-4567
            </Button>
            <Button variant="outline" className="btn-outline">
              <Mail className="mr-2 h-4 w-4" />
              hello@symbiotic7.com
            </Button>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export default ConsultationForm