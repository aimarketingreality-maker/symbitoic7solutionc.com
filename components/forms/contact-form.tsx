'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import toast from 'react-hot-toast'
import { Button } from '@/components/ui/button'
import { Send, CheckCircle, User, Mail, Phone, Building, FileText } from 'lucide-react'
import { contactFormSchema, type ContactFormData } from '@/lib/validations/contact'
import { cn } from '@/lib/utils'

export default function ContactForm() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ContactFormData>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      newsletter: false,
      privacy: false,
    },
  })

  const onSubmit = async (data: ContactFormData) => {
    setIsSubmitting(true)

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...data,
          source: 'standard-contact',
        }),
      })

      const result = await response.json()

      if (!response.ok) {
        if (result.details) {
          // Handle validation errors
          result.details.forEach((error: any) => {
            toast.error(`${error.field}: ${error.message}`)
          })
        } else {
          toast.error(result.error || 'Failed to send message. Please try again.')
        }
        return
      }

      // Success
      toast.success(result.message || 'Message sent successfully!')
      setIsSubmitted(true)
      reset()

      // Reset form after 5 seconds
      setTimeout(() => {
        setIsSubmitted(false)
      }, 5000)

    } catch (error) {
      console.error('Contact form error:', error)
      toast.error('An unexpected error occurred. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isSubmitted) {
    return (
      <div className="text-center py-12 bg-green-50 rounded-xl border border-green-200">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle className="w-8 h-8 text-green-600" />
        </div>
        <h3 className="text-xl font-semibold text-neutral-900 mb-2">Thank You!</h3>
        <p className="text-neutral-600">
          Your message has been sent successfully. We'll get back to you within 24 hours.
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <label htmlFor="name" className="form-label">
            Name *
          </label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-neutral-400" />
            <input
              id="name"
              type="text"
              {...register('name')}
              className={cn(
                'form-input pl-10',
                errors.name && 'border-error-500 focus:ring-error-500'
              )}
              placeholder="John Doe"
              disabled={isSubmitting}
            />
          </div>
          {errors.name && (
            <p className="form-error">{errors.name.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="email" className="form-label">
            Email *
          </label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-neutral-400" />
            <input
              id="email"
              type="email"
              {...register('email')}
              className={cn(
                'form-input pl-10',
                errors.email && 'border-error-500 focus:ring-error-500'
              )}
              placeholder="john@example.com"
              disabled={isSubmitting}
            />
          </div>
          {errors.email && (
            <p className="form-error">{errors.email.message}</p>
          )}
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <label htmlFor="phone" className="form-label">
            Phone Number
          </label>
          <div className="relative">
            <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-neutral-400" />
            <input
              id="phone"
              type="tel"
              {...register('phone')}
              className={cn(
                'form-input pl-10',
                errors.phone && 'border-error-500 focus:ring-error-500'
              )}
              placeholder="+1 (555) 123-4567"
              disabled={isSubmitting}
            />
          </div>
          {errors.phone && (
            <p className="form-error">{errors.phone.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="company" className="form-label">
            Company
          </label>
          <div className="relative">
            <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-neutral-400" />
            <input
              id="company"
              type="text"
              {...register('company')}
              className={cn(
                'form-input pl-10',
                errors.company && 'border-error-500 focus:ring-error-500'
              )}
              placeholder="Acme Corporation"
              disabled={isSubmitting}
            />
          </div>
          {errors.company && (
            <p className="form-error">{errors.company.message}</p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="service" className="form-label">
          Service Interest
        </label>
        <select
          id="service"
          {...register('service')}
          className={cn(
            'form-input',
            errors.service && 'border-error-500 focus:ring-error-500'
          )}
          disabled={isSubmitting}
        >
          <option value="">Select a service</option>
          <option value="ai-automation">AI Automation</option>
          <option value="process-optimization">Process Optimization</option>
          <option value="digital-transformation">Digital Transformation</option>
          <option value="change-management">Change Management</option>
          <option value="consulting">General Consulting</option>
          <option value="other">Other</option>
        </select>
        {errors.service && (
          <p className="form-error">{errors.service.message}</p>
        )}
      </div>

      <div>
        <label htmlFor="message" className="form-label">
          Message *
        </label>
        <div className="relative">
          <FileText className="absolute left-3 top-3 w-4 h-4 text-neutral-400" />
          <textarea
            id="message"
            rows={5}
            {...register('message')}
            className={cn(
              'form-input resize-none pl-10',
              errors.message && 'border-error-500 focus:ring-error-500'
            )}
            placeholder="Tell us about your project and how we can help..."
            disabled={isSubmitting}
          />
        </div>
        {errors.message && (
          <p className="form-error">{errors.message.message}</p>
        )}
      </div>

      <div className="space-y-4">
        <div className="flex items-start space-x-3">
          <input
            id="newsletter"
            type="checkbox"
            {...register('newsletter')}
            className="mt-1 h-4 w-4 text-deep-trust-600 border-neutral-300 rounded focus:ring-deep-trust-500"
            disabled={isSubmitting}
          />
          <label htmlFor="newsletter" className="text-sm text-neutral-600">
            I'd like to receive updates about Symbiotic7 Solutions' services and insights.
          </label>
        </div>

        <div className="flex items-start space-x-3">
          <input
            id="privacy"
            type="checkbox"
            {...register('privacy')}
            className={cn(
              'mt-1 h-4 w-4 text-deep-trust-600 border-neutral-300 rounded focus:ring-deep-trust-500',
              errors.privacy && 'border-error-500 focus:ring-error-500'
            )}
            disabled={isSubmitting}
          />
          <label htmlFor="privacy" className="text-sm text-neutral-600">
            I agree to the{' '}
            <a href="/privacy" className="text-deep-trust-600 hover:text-deep-trust-700 underline">
              privacy policy
            </a>{' '}
            and consent to Symbiotic7 Solutions processing my personal data to respond to my inquiry.
            *
          </label>
        </div>
        {errors.privacy && (
          <p className="form-error">{errors.privacy.message}</p>
        )}
      </div>

      <Button
        type="submit"
        disabled={isSubmitting}
        className="w-full btn-primary"
        size="lg"
      >
        {isSubmitting ? (
          <>
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-3"></div>
            Sending...
          </>
        ) : (
          <>
            <Send className="mr-2 h-5 w-5" />
            Send Message
          </>
        )}
      </Button>

      <p className="text-xs text-neutral-500 text-center">
        We'll never share your information with third parties. Read our{' '}
        <a href="/privacy" className="text-deep-trust-600 hover:text-deep-trust-700 underline">
          privacy policy
        </a>{' '}
        for more details.
      </p>
    </form>
  )
}