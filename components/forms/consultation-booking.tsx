'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import toast from 'react-hot-toast'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Calendar,
  Clock,
  User,
  Mail,
  Phone,
  Video,
  CheckCircle,
  AlertCircle,
  Info,
  ChevronRight,
  Star
} from 'lucide-react'
import { consultationFormSchema, type ConsultationFormData } from '@/lib/validations/contact'
import { cn } from '@/lib/utils'

interface TimeSlot {
  id: string
  time: string
  available: boolean
  consultant?: string
}

interface DaySchedule {
  date: string
  dayName: string
  slots: TimeSlot[]
}

const consultationTypes = [
  {
    id: 'strategy-assessment',
    name: 'AI Strategy Assessment',
    duration: '30 minutes',
    description: 'Evaluate your current AI readiness and identify opportunities',
    recommended: true,
    icon: Star
  },
  {
    id: 'project-scoping',
    name: 'Project Scoping',
    duration: '45 minutes',
    description: 'Detailed discussion of your specific AI project requirements',
    recommended: false,
    icon: Calendar
  },
  {
    id: 'technical-deep-dive',
    name: 'Technical Deep Dive',
    duration: '60 minutes',
    description: 'Technical consultation for complex AI implementations',
    recommended: false,
    icon: Video
  }
]

const generateTimeSlots = (): DaySchedule[] => {
  const today = new Date()
  const schedules: DaySchedule[] = []

  for (let i = 0; i < 7; i++) {
    const date = new Date(today)
    date.setDate(today.getDate() + i)

    if (date.getDay() !== 0 && date.getDay() !== 6) { // Skip weekends
      const dayName = date.toLocaleDateString('en-US', { weekday: 'long' })
      const dateString = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })

      const slots: TimeSlot[] = [
        { id: `${i}-9am`, time: '9:00 AM', available: Math.random() > 0.3, consultant: 'Dr. Sarah Chen' },
        { id: `${i}-10am`, time: '10:00 AM', available: Math.random() > 0.3, consultant: 'Michael Rodriguez' },
        { id: `${i}-11am`, time: '11:00 AM', available: Math.random() > 0.3, consultant: 'Dr. Sarah Chen' },
        { id: `${i}-2pm`, time: '2:00 PM', available: Math.random() > 0.3, consultant: 'Emily Johnson' },
        { id: `${i}-3pm`, time: '3:00 PM', available: Math.random() > 0.3, consultant: 'Michael Rodriguez' },
        { id: `${i}-4pm`, time: '4:00 PM', available: Math.random() > 0.3, consultant: 'Emily Johnson' },
      ]

      schedules.push({
        date: dateString,
        dayName,
        slots
      })
    }
  }

  return schedules
}

export default function ConsultationBooking() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isBooked, setIsBooked] = useState(false)
  const [selectedType, setSelectedType] = useState(consultationTypes[0])
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null)
  const [selectedDate, setSelectedDate] = useState<string>('')
  const [timeSlots] = useState<DaySchedule[]>(generateTimeSlots())

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset,
  } = useForm<ConsultationFormData>({
    resolver: zodResolver(consultationFormSchema),
    defaultValues: {
      newsletter: false,
      privacy: false,
    },
  })

  const onSubmit = async (data: ConsultationFormData) => {
    if (!selectedSlot || !selectedDate) {
      toast.error('Please select a time slot for your consultation')
      return
    }

    setIsSubmitting(true)

    try {
      const bookingData = {
        ...data,
        consultationType: selectedType.name,
        consultationDuration: selectedType.duration,
        selectedDate,
        selectedTime: selectedSlot.time,
        consultant: selectedSlot.consultant,
      }

      const response = await fetch('/api/consultation', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(bookingData),
      })

      const result = await response.json()

      if (!response.ok) {
        toast.error(result.error || 'Failed to book consultation. Please try again.')
        return
      }

      // Success
      toast.success(result.message || 'Consultation booked successfully!')
      setIsBooked(true)
      reset()
      setSelectedSlot(null)
      setSelectedDate('')

      // Reset form after 10 seconds
      setTimeout(() => {
        setIsBooked(false)
      }, 10000)

    } catch (error) {
      console.error('Consultation booking error:', error)
      toast.error('An unexpected error occurred. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleSlotSelect = (date: string, slot: TimeSlot) => {
    if (!slot.available) return

    setSelectedDate(date)
    setSelectedSlot(slot)
    setValue('timeline', 'immediately') // Set timeline to immediate for consultation
  }

  if (isBooked) {
    return (
      <Card className="border-green-200 bg-green-50">
        <CardContent className="p-8 text-center">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-green-600" />
          </div>
          <h3 className="text-2xl font-bold text-neutral-900 mb-4">Consultation Booked!</h3>
          <div className="bg-white rounded-lg p-6 max-w-md mx-auto mb-6 text-left">
            <h4 className="font-semibold text-neutral-900 mb-3">Consultation Details:</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-neutral-600">Type:</span>
                <span className="font-medium">{selectedType.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-600">Duration:</span>
                <span className="font-medium">{selectedType.duration}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-600">Date:</span>
                <span className="font-medium">{selectedDate}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-600">Time:</span>
                <span className="font-medium">{selectedSlot?.time}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-neutral-600">Consultant:</span>
                <span className="font-medium">{selectedSlot?.consultant}</span>
              </div>
            </div>
          </div>
          <p className="text-neutral-600 mb-4">
            You'll receive a confirmation email with calendar invite and meeting link shortly.
          </p>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start space-x-2">
              <Info className="w-5 h-5 text-blue-600 mt-0.5" />
              <div className="text-sm text-blue-800">
                <p className="font-medium">What's next?</p>
                <p>Prepare your questions and any relevant project information. Our consultant will reach out 24 hours before the meeting to confirm.</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="shadow-lg">
      <CardHeader className="bg-gradient-to-r from-innovation-50 to-deep-trust-50">
        <CardTitle className="flex items-center space-x-2">
          <Calendar className="h-5 w-5 text-innovation-600" />
          <span>Schedule Your Consultation</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          {/* Consultation Type Selection */}
          <div>
            <h3 className="text-lg font-semibold text-neutral-900 mb-4">Choose Consultation Type</h3>
            <div className="grid md:grid-cols-3 gap-4">
              {consultationTypes.map((type) => (
                <div
                  key={type.id}
                  onClick={() => setSelectedType(type)}
                  className={cn(
                    "relative p-4 border rounded-lg cursor-pointer transition-all duration-200",
                    selectedType.id === type.id
                      ? "border-innovation-500 bg-innovation-50 ring-2 ring-innovation-200"
                      : "border-neutral-200 hover:border-neutral-300"
                  )}
                >
                  {type.recommended && (
                    <Badge className="absolute -top-2 left-1/2 transform -translate-x-1/2 bg-premium-500 text-white text-xs">
                      Recommended
                    </Badge>
                  )}
                  <div className="flex items-center space-x-3 mb-3">
                    <type.icon className="w-5 h-5 text-innovation-600" />
                    <h4 className="font-medium text-neutral-900">{type.name}</h4>
                  </div>
                  <div className="flex items-center text-innovation-600 text-sm font-medium mb-2">
                    <Clock className="w-3 h-3 mr-1" />
                    {type.duration}
                  </div>
                  <p className="text-sm text-neutral-600">{type.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Time Slot Selection */}
          <div>
            <h3 className="text-lg font-semibold text-neutral-900 mb-4">Select a Time Slot</h3>
            <div className="space-y-4">
              {timeSlots.map((day) => (
                <div key={day.date} className="border border-neutral-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-medium text-neutral-900">
                      {day.dayName}, {day.date}
                    </h4>
                    <Badge variant="outline" className="text-xs">
                      {day.slots.filter(s => s.available).length} slots available
                    </Badge>
                  </div>
                  <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
                    {day.slots.map((slot) => (
                      <button
                        key={slot.id}
                        type="button"
                        onClick={() => handleSlotSelect(day.date, slot)}
                        disabled={!slot.available}
                        className={cn(
                          "p-2 text-sm border rounded-lg transition-all duration-200",
                          selectedDate === day.date && selectedSlot?.id === slot.id
                            ? "border-innovation-500 bg-innovation-100 text-innovation-700"
                            : slot.available
                              ? "border-neutral-200 hover:border-innovation-300 hover:bg-innovation-50"
                              : "border-neutral-100 bg-neutral-50 text-neutral-400 cursor-not-allowed"
                        )}
                      >
                        {slot.time}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {selectedSlot && (
              <div className="mt-4 p-4 bg-innovation-50 border border-innovation-200 rounded-lg">
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-5 h-5 text-innovation-600" />
                  <span className="text-sm font-medium text-innovation-800">
                    Selected: {selectedDate} at {selectedSlot.time} with {selectedSlot.consultant}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Contact Information */}
          <div>
            <h3 className="text-lg font-semibold text-neutral-900 mb-4">Your Information</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="name" className="form-label">
                  Full Name *
                </label>
                <input
                  id="name"
                  type="text"
                  {...register('name')}
                  className={cn(
                    'form-input',
                    errors.name && 'border-error-500 focus:ring-error-500'
                  )}
                  placeholder="John Doe"
                  disabled={isSubmitting}
                />
                {errors.name && (
                  <p className="form-error">{errors.name.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="email" className="form-label">
                  Work Email *
                </label>
                <input
                  id="email"
                  type="email"
                  {...register('email')}
                  className={cn(
                    'form-input',
                    errors.email && 'border-error-500 focus:ring-error-500'
                  )}
                  placeholder="john@company.com"
                  disabled={isSubmitting}
                />
                {errors.email && (
                  <p className="form-error">{errors.email.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="phone" className="form-label">
                  Phone Number *
                </label>
                <input
                  id="phone"
                  type="tel"
                  {...register('phone')}
                  className={cn(
                    'form-input',
                    errors.phone && 'border-error-500 focus:ring-error-500'
                  )}
                  placeholder="+1 (555) 123-4567"
                  disabled={isSubmitting}
                />
                {errors.phone && (
                  <p className="form-error">{errors.phone.message}</p>
                )}
              </div>

              <div>
                <label htmlFor="company" className="form-label">
                  Company Name *
                </label>
                <input
                  id="company"
                  type="text"
                  {...register('company')}
                  className={cn(
                    'form-input',
                    errors.company && 'border-error-500 focus:ring-error-500'
                  )}
                  placeholder="Acme Corporation"
                  disabled={isSubmitting}
                />
                {errors.company && (
                  <p className="form-error">{errors.company.message}</p>
                )}
              </div>
            </div>

            <div className="mt-4">
              <label htmlFor="message" className="form-label">
                What would you like to discuss? (Optional)
              </label>
              <textarea
                id="message"
                rows={3}
                {...register('message')}
                className={cn(
                  'form-input resize-none',
                  errors.message && 'border-error-500 focus:ring-error-500'
                )}
                placeholder="Briefly describe what you'd like to discuss during the consultation..."
                disabled={isSubmitting}
              />
              {errors.message && (
                <p className="form-error">{errors.message.message}</p>
              )}
            </div>
          </div>

          {/* Meeting Preferences */}
          <div>
            <h3 className="text-lg font-semibold text-neutral-900 mb-4">Meeting Preferences</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="form-label">Preferred Meeting Format</label>
                <div className="space-y-2">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="meetingFormat"
                      value="video"
                      defaultChecked
                      className="mr-2 text-innovation-600 focus:ring-innovation-500"
                    />
                    <Video className="w-4 h-4 mr-2 text-neutral-600" />
                    <span className="text-neutral-700">Video Call (Zoom/Teams)</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="meetingFormat"
                      value="phone"
                      className="mr-2 text-innovation-600 focus:ring-innovation-500"
                    />
                    <Phone className="w-4 h-4 mr-2 text-neutral-600" />
                    <span className="text-neutral-700">Phone Call</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="form-label">Additional Attendees</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Names and emails of additional attendees (optional)"
                  disabled={isSubmitting}
                />
              </div>
            </div>
          </div>

          {/* Terms and Conditions */}
          <div className="space-y-4">
            <div className="flex items-start space-x-3">
              <input
                id="newsletter"
                type="checkbox"
                {...register('newsletter')}
                className="mt-1 h-4 w-4 text-innovation-600 border-neutral-300 rounded focus:ring-innovation-500"
                disabled={isSubmitting}
              />
              <label htmlFor="newsletter" className="text-sm text-neutral-600">
                Send me AI insights and consultation preparation tips.
              </label>
            </div>

            <div className="flex items-start space-x-3">
              <input
                id="privacy"
                type="checkbox"
                {...register('privacy')}
                className={cn(
                  'mt-1 h-4 w-4 text-innovation-600 border-neutral-300 rounded focus:ring-innovation-500',
                  errors.privacy && 'border-error-500 focus:ring-error-500'
                )}
                disabled={isSubmitting}
              />
              <label htmlFor="privacy" className="text-sm text-neutral-600">
                I agree to the{' '}
                <a href="/privacy" className="text-innovation-600 hover:text-innovation-700 underline">
                  privacy policy
                </a>{' '}
                and understand that this consultation is free with no obligation. *
              </label>
            </div>
            {errors.privacy && (
              <p className="form-error">{errors.privacy.message}</p>
            )}
          </div>

          {/* Important Information */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-start space-x-2">
              <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5" />
              <div className="text-sm text-blue-800">
                <p className="font-medium mb-1">Important Information</p>
                <ul className="space-y-1">
                  <li>• Free consultation with no obligation</li>
                  <li>• You'll receive a calendar invite with meeting link</li>
                  <li>• Consultation will be recorded for quality purposes</li>
                  <li>• 24-hour notice required for rescheduling</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <Button
            type="submit"
            disabled={isSubmitting || !selectedSlot}
            className="w-full btn-primary py-3 text-lg font-semibold"
          >
            {isSubmitting ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                Booking Consultation...
              </>
            ) : (
              <>
                <Calendar className="mr-2 h-5 w-5" />
                Book Free Consultation
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}