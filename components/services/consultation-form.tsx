'use client'

import { useState } from 'react'
import { Calendar, Clock, Shield, Award, CheckCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

interface ConsultationFormProps {
  selectedService?: string
}

export default function ConsultationForm({ selectedService }: ConsultationFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    company: '',
    phone: '',
    service: selectedService || '',
    timeline: '',
    budget: '',
    message: ''
  })

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)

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

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }))
  }

  if (isSubmitted) {
    return (
      <Card className="max-w-2xl mx-auto">
        <CardContent className="p-8 text-center">
          <div className="w-16 h-16 bg-success-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="h-8 w-8 text-success-600" />
          </div>
          <h3 className="text-2xl font-bold text-neutral-900 mb-4">
            Consultation Request Submitted!
          </h3>
          <p className="text-neutral-600 mb-6">
            Thank you for your interest in our AI consulting services. Our team will contact you within 24 hours to schedule your consultation.
          </p>
          <div className="space-y-3 text-sm text-neutral-600">
            <div className="flex items-center justify-center space-x-2">
              <Clock className="h-4 w-4" />
              <span>Response within 24 hours</span>
            </div>
            <div className="flex items-center justify-center space-x-2">
              <Shield className="h-4 w-4" />
              <span>No-obligation consultation</span>
            </div>
            <div className="flex items-center justify-center space-x-2">
              <Award className="h-4 w-4" />
              <span>15 years proven expertise</span>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <Badge className="mb-4 badge-primary">Free Consultation</Badge>
        <h2 className="text-3xl font-bold text-neutral-900 mb-4">
          Schedule Your AI Transformation Consultation
        </h2>
        <p className="text-lg text-neutral-600">
          Discuss your specific needs with our expert team and discover how 15 years of experience can benefit your organization.
        </p>
      </div>

      <Card className="max-w-2xl mx-auto">
        <CardHeader>
          <CardTitle className="text-center">Consultation Request</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="form-label" htmlFor="name">
                  Full Name *
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  className="form-input"
                  placeholder="John Doe"
                />
              </div>
              <div>
                <label className="form-label" htmlFor="email">
                  Email Address *
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  className="form-input"
                  placeholder="john@company.com"
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="form-label" htmlFor="company">
                  Company Name *
                </label>
                <input
                  type="text"
                  id="company"
                  name="company"
                  required
                  value={formData.company}
                  onChange={handleChange}
                  className="form-input"
                  placeholder="Acme Corporation"
                />
              </div>
              <div>
                <label className="form-label" htmlFor="phone">
                  Phone Number
                </label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className="form-input"
                  placeholder="+1 (555) 123-4567"
                />
              </div>
            </div>

            <div>
              <label className="form-label" htmlFor="service">
                Service of Interest *
              </label>
              <select
                id="service"
                name="service"
                required
                value={formData.service}
                onChange={handleChange}
                className="form-input"
              >
                <option value="">Select a service</option>
                <option value="ai-strategy">AI Strategy Consulting</option>
                <option value="machine-learning">Machine Learning Implementation</option>
                <option value="data-analytics">Data Analytics & Insights</option>
                <option value="process-automation">Process Automation</option>
                <option value="ai-integration">AI Integration & Modernization</option>
                <option value="training-support">Training & Support</option>
                <option value="multiple">Multiple Services</option>
                <option value="not-sure">Not Sure - Need Guidance</option>
              </select>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="form-label" htmlFor="timeline">
                  Project Timeline
                </label>
                <select
                  id="timeline"
                  name="timeline"
                  value={formData.timeline}
                  onChange={handleChange}
                  className="form-input"
                >
                  <option value="">Select timeline</option>
                  <option value="immediate">Immediate (Within 1 month)</option>
                  <option value="soont">Soon (1-3 months)</option>
                  <option value="planning">Planning (3-6 months)</option>
                  <option value="exploring">Exploring options</option>
                </select>
              </div>
              <div>
                <label className="form-label" htmlFor="budget">
                  Estimated Budget
                </label>
                <select
                  id="budget"
                  name="budget"
                  value={formData.budget}
                  onChange={handleChange}
                  className="form-input"
                >
                  <option value="">Select budget range</option>
                  <option value="5k-15k">$5,000 - $15,000</option>
                  <option value="15k-50k">$15,000 - $50,000</option>
                  <option value="50k-100k">$50,000 - $100,000</option>
                  <option value="100k+">$100,000+</option>
                  <option value="custom">Custom proposal needed</option>
                </select>
              </div>
            </div>

            <div>
              <label className="form-label" htmlFor="message">
                Project Details / Questions
              </label>
              <textarea
                id="message"
                name="message"
                rows={4}
                value={formData.message}
                onChange={handleChange}
                className="form-input"
                placeholder="Tell us about your project goals, challenges, or any specific questions you have..."
              />
            </div>

            <div className="flex items-center space-x-2 text-sm text-neutral-600">
              <Shield className="h-4 w-4 text-deep-trust-600" />
              <span>Your information is secure and will never be shared with third parties.</span>
            </div>

            <Button
              type="submit"
              size="lg"
              disabled={isSubmitting}
              className="w-full btn-primary"
            >
              {isSubmitting ? 'Submitting...' : 'Schedule Consultation'}
            </Button>
          </form>
        </CardContent>
      </Card>

      <div className="mt-8 text-center">
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center text-sm text-neutral-600">
          <div className="flex items-center space-x-2">
            <Clock className="h-4 w-4" />
            <span>Response within 24 hours</span>
          </div>
          <div className="flex items-center space-x-2">
            <Calendar className="h-4 w-4" />
            <span>Flexible scheduling options</span>
          </div>
          <div className="flex items-center space-x-2">
            <Award className="h-4 w-4" />
            <span>15 years proven expertise</span>
          </div>
        </div>
      </div>
    </div>
  )
}