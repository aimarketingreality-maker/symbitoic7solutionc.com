'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import toast from 'react-hot-toast'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import {
  Send,
  MessageSquare,
  Clock,
  CheckCircle,
  User,
  Mail,
  Phone
} from 'lucide-react'
import { contactFormSchema, type ContactFormData } from '@/lib/validations/contact'
import { cn } from '@/lib/utils'

interface QuickContactData {
  name: string
  email: string
  message: string
  phone?: string
}

const quickContactSchema = contactFormSchema.pick({
  name: true,
  email: true,
  phone: true,
  message: true,
})

export default function QuickContactForm() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<QuickContactData>({
    resolver: zodResolver(quickContactSchema),
  })

  const onSubmit = async (data: QuickContactData) => {
    setIsSubmitting(true)

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...data,
          source: 'quick-contact',
          priority: 'normal',
        }),
      })

      const result = await response.json()

      if (!response.ok) {
        toast.error(result.error || 'Failed to send message. Please try again.')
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
      console.error('Quick contact form error:', error)
      toast.error('An unexpected error occurred. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isSubmitted) {
    return (
      <Card className="border-green-200 bg-green-50">
        <CardContent className="p-8 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
          <h3 className="text-xl font-semibold text-neutral-900 mb-2">Message Sent!</h3>
          <p className="text-neutral-600 mb-4">
            We'll get back to you within 24 hours with a response.
          </p>
          <div className="flex items-center justify-center text-sm text-neutral-500">
            <Clock className="w-4 h-4 mr-1" />
            Response time: Less than 24 hours
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="shadow-lg">
      <CardContent className="p-6">
        <div className="mb-6">
          <div className="flex items-center space-x-2 mb-2">
            <MessageSquare className="w-5 h-5 text-innovation-600" />
            <h3 className="text-lg font-semibold text-neutral-900">Quick Contact</h3>
          </div>
          <p className="text-sm text-neutral-600">
            For general inquiries or brief questions, we'll respond within 24 hours.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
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
                placeholder="Your name"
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
                placeholder="your@email.com"
                disabled={isSubmitting}
              />
            </div>
            {errors.email && (
              <p className="form-error">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="phone" className="form-label">
              Phone (Optional)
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
            <label htmlFor="message" className="form-label">
              Message *
            </label>
            <textarea
              id="message"
              rows={4}
              {...register('message')}
              className={cn(
                'form-input resize-none',
                errors.message && 'border-error-500 focus:ring-error-500'
              )}
              placeholder="Tell us briefly what you'd like to know or discuss..."
              disabled={isSubmitting}
            />
            {errors.message && (
              <p className="form-error">{errors.message.message}</p>
            )}
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start space-x-2">
              <Clock className="w-5 h-5 text-blue-600 mt-0.5" />
              <div className="text-sm text-blue-800">
                <p className="font-medium">Quick Response Guarantee</p>
                <p>We respond to all inquiries within 24 hours. For urgent matters, please call us directly.</p>
              </div>
            </div>
          </div>

          <Button
            type="submit"
            disabled={isSubmitting}
            className="w-full btn-primary"
          >
            {isSubmitting ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Sending...
              </>
            ) : (
              <>
                <Send className="mr-2 h-4 w-4" />
                Send Message
              </>
            )}
          </Button>

          <div className="text-center">
            <p className="text-xs text-neutral-500">
              Prefer a detailed project inquiry?{' '}
              <a href="#comprehensive-form" className="text-innovation-600 hover:text-innovation-700 font-medium">
                Use our comprehensive form
              </a>
            </p>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}