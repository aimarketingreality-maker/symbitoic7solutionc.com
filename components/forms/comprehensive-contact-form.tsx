'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import toast from 'react-hot-toast'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  User,
  Building,
  Mail,
  Phone,
  FileText,
  Calendar,
  DollarSign,
  Globe,
  Upload,
  CheckCircle,
  AlertCircle,
  Info,
  ArrowRight
} from 'lucide-react'
import { consultationFormSchema, type ConsultationFormData } from '@/lib/validations/contact'
import { cn } from '@/lib/utils'

const industries = [
  'Manufacturing',
  'Healthcare',
  'Financial Services',
  'Retail & E-commerce',
  'Technology',
  'Logistics & Supply Chain',
  'Energy & Utilities',
  'Government',
  'Education',
  'Other'
]

const companySizes = [
  '1-10',
  '11-50',
  '51-200',
  '201-500',
  '501-1000',
  '1000+'
]

const challenges = [
  'Process Inefficiency',
  'Data Management',
  'Customer Experience',
  'Cost Reduction',
  'Predictive Analytics',
  'Automation',
  'Quality Control',
  'Supply Chain Optimization',
  'Regulatory Compliance',
  'Other'
]

const timelines = [
  { value: 'immediately', label: 'Immediately (ASAP)' },
  { value: '1-3-months', label: '1-3 months' },
  { value: '3-6-months', label: '3-6 months' },
  { value: '6-12-months', label: '6-12 months' },
  { value: 'just-exploring', label: 'Just exploring options' }
]

const budgets = [
  { value: 'under-10k', label: 'Under $10,000' },
  { value: '10k-25k', label: '$10,000 - $25,000' },
  { value: '25k-50k', label: '$25,000 - $50,000' },
  { value: '50k-100k', label: '$50,000 - $100,000' },
  { value: 'over-100k', label: 'Over $100,000' },
  { value: 'not-sure', label: 'Not sure / Need guidance' }
]

export default function ComprehensiveContactForm() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [currentStep, setCurrentStep] = useState(1)
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([])

  const {
    register,
    handleSubmit,
    formState: { errors },
    trigger,
    watch,
    setValue,
    reset,
  } = useForm<ConsultationFormData>({
    resolver: zodResolver(consultationFormSchema),
    defaultValues: {
      newsletter: false,
      privacy: false,
      currentChallenges: [],
    },
  })

  const watchedChallenges = watch('currentChallenges')

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files
    if (files) {
      const newFiles = Array.from(files).filter(file => file.size <= 5 * 1024 * 1024) // 5MB limit
      setUploadedFiles(prev => [...prev, ...newFiles])
    }
  }

  const removeFile = (index: number) => {
    setUploadedFiles(prev => prev.filter((_, i) => i !== index))
  }

  const handleChallengeToggle = (challenge: string) => {
    const currentChallenges = watch('currentChallenges') || []
    if (currentChallenges.includes(challenge)) {
      setValue('currentChallenges', currentChallenges.filter((c: string) => c !== challenge))
    } else {
      setValue('currentChallenges', [...currentChallenges, challenge])
    }
  }

  const nextStep = async () => {
    const fieldsToValidate = getFieldsForStep(currentStep)
    const isValid = await trigger(fieldsToValidate as any)
    if (isValid) {
      setCurrentStep(prev => Math.min(prev + 1, 4))
    }
  }

  const prevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1))
  }

  const getFieldsForStep = (step: number) => {
    switch (step) {
      case 1:
        return ['name', 'email', 'phone', 'company', 'jobTitle']
      case 2:
        return ['companySize', 'industry', 'currentChallenges']
      case 3:
        return ['timeline', 'budget']
      case 4:
        return ['privacy']
      default:
        return []
    }
  }

  const onSubmit = async (data: ConsultationFormData) => {
    setIsSubmitting(true)

    try {
      const formData = new FormData()

      // Add all form fields
      Object.entries(data).forEach(([key, value]) => {
        if (Array.isArray(value)) {
          formData.append(key, JSON.stringify(value))
        } else {
          formData.append(key, String(value))
        }
      })

      // Add uploaded files
      uploadedFiles.forEach((file, index) => {
        formData.append(`file_${index}`, file)
      })

      const response = await fetch('/api/contact', {
        method: 'POST',
        body: formData,
      })

      const result = await response.json()

      if (!response.ok) {
        if (result.details) {
          result.details.forEach((error: any) => {
            toast.error(`${error.field}: ${error.message}`)
          })
        } else {
          toast.error(result.error || 'Failed to send inquiry. Please try again.')
        }
        return
      }

      // Success
      toast.success(result.message || 'Inquiry sent successfully! We\'ll contact you within 24 hours.')
      setIsSubmitted(true)
      reset()
      setUploadedFiles([])
      setCurrentStep(1)

      // Reset form after 10 seconds
      setTimeout(() => {
        setIsSubmitted(false)
      }, 10000)

    } catch (error) {
      console.error('Comprehensive form error:', error)
      toast.error('An unexpected error occurred. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isSubmitted) {
    return (
      <div className="text-center py-12 bg-green-50 rounded-xl border border-green-200">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="w-10 h-10 text-green-600" />
        </div>
        <h3 className="text-2xl font-bold text-neutral-900 mb-4">Thank You!</h3>
        <p className="text-lg text-neutral-600 mb-4">
          Your comprehensive project inquiry has been received successfully.
        </p>
        <div className="bg-white rounded-lg p-4 max-w-md mx-auto mb-6">
          <h4 className="font-semibold text-neutral-900 mb-2">What happens next:</h4>
          <ul className="text-sm text-neutral-600 space-y-1 text-left">
            <li>• Our team will review your detailed requirements</li>
            <li>• You'll receive a confirmation email within 2 hours</li>
            <li>• Our experts will prepare personalized recommendations</li>
            <li>• We'll contact you within 24 hours to schedule a consultation</li>
          </ul>
        </div>
        <p className="text-sm text-neutral-500">
          Case Reference: #{Math.random().toString(36).substr(2, 9).toUpperCase()}
        </p>
      </div>
    )
  }

  const progressSteps = [
    { title: 'Contact Info', description: 'Your details' },
    { title: 'Company Info', description: 'About your business' },
    { title: 'Project Details', description: 'Timeline & budget' },
    { title: 'Review', description: 'Confirm & submit' }
  ]

  return (
    <div className="bg-white rounded-xl shadow-lg border border-neutral-200 p-8">
      {/* Progress Steps */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          {progressSteps.map((step, index) => (
            <div key={index} className="flex items-center flex-1">
              <div className={cn(
                "w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold transition-all duration-300",
                currentStep > index + 1
                  ? "bg-green-500 text-white"
                  : currentStep === index + 1
                    ? "bg-innovation-600 text-white"
                    : "bg-neutral-200 text-neutral-500"
              )}>
                {currentStep > index + 1 ? (
                  <CheckCircle className="w-5 h-5" />
                ) : (
                  index + 1
                )}
              </div>
              {index < progressSteps.length - 1 && (
                <div className={cn(
                  "flex-1 h-1 mx-2 transition-all duration-300",
                  currentStep > index + 1 ? "bg-green-500" : "bg-neutral-200"
                )} />
              )}
            </div>
          ))}
        </div>
        <div className="flex justify-between text-xs text-neutral-600">
          {progressSteps.map((step, index) => (
            <div key={index} className="flex-1 text-center">
              <div className="font-medium">{step.title}</div>
              <div className="text-neutral-500">{step.description}</div>
            </div>
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Step 1: Contact Information */}
        {currentStep === 1 && (
          <div className="space-y-6 animate-in fade-in duration-300">
            <div>
              <h3 className="text-xl font-semibold text-neutral-900 mb-4 flex items-center">
                <User className="w-5 h-5 mr-2 text-innovation-600" />
                Contact Information
              </h3>
              <div className="grid md:grid-cols-2 gap-6">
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
                  <label htmlFor="jobTitle" className="form-label">
                    Job Title
                  </label>
                  <input
                    id="jobTitle"
                    type="text"
                    {...register('jobTitle')}
                    className={cn(
                      'form-input',
                      errors.jobTitle && 'border-error-500 focus:ring-error-500'
                    )}
                    placeholder="CTO, VP Engineering, etc."
                    disabled={isSubmitting}
                  />
                  {errors.jobTitle && (
                    <p className="form-error">{errors.jobTitle.message}</p>
                  )}
                </div>
              </div>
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
        )}

        {/* Step 2: Company Information */}
        {currentStep === 2 && (
          <div className="space-y-6 animate-in fade-in duration-300">
            <div>
              <h3 className="text-xl font-semibold text-neutral-900 mb-4 flex items-center">
                <Building className="w-5 h-5 mr-2 text-innovation-600" />
                Company Information
              </h3>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="companySize" className="form-label">
                    Company Size *
                  </label>
                  <select
                    id="companySize"
                    {...register('companySize')}
                    className={cn(
                      'form-input',
                      errors.companySize && 'border-error-500 focus:ring-error-500'
                    )}
                    disabled={isSubmitting}
                  >
                    <option value="">Select company size</option>
                    {companySizes.map(size => (
                      <option key={size} value={size}>{size} employees</option>
                    ))}
                  </select>
                  {errors.companySize && (
                    <p className="form-error">{errors.companySize.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="industry" className="form-label">
                    Industry *
                  </label>
                  <select
                    id="industry"
                    {...register('industry')}
                    className={cn(
                      'form-input',
                      errors.industry && 'border-error-500 focus:ring-error-500'
                    )}
                    disabled={isSubmitting}
                  >
                    <option value="">Select your industry</option>
                    {industries.map(industry => (
                      <option key={industry} value={industry}>{industry}</option>
                    ))}
                  </select>
                  {errors.industry && (
                    <p className="form-error">{errors.industry.message}</p>
                  )}
                </div>
              </div>
            </div>

            <div>
              <label className="form-label">
                Current Challenges * (Select all that apply)
              </label>
              <div className="grid md:grid-cols-2 gap-3">
                {challenges.map(challenge => (
                  <label
                    key={challenge}
                    className="flex items-center p-3 border rounded-lg cursor-pointer transition-all hover:bg-neutral-50"
                  >
                    <input
                      type="checkbox"
                      checked={watchedChallenges?.includes(challenge) || false}
                      onChange={() => handleChallengeToggle(challenge)}
                      className="mr-3 h-4 w-4 text-innovation-600 border-neutral-300 rounded focus:ring-innovation-500"
                      disabled={isSubmitting}
                    />
                    <span className="text-sm text-neutral-700">{challenge}</span>
                  </label>
                ))}
              </div>
              {errors.currentChallenges && (
                <p className="form-error">{errors.currentChallenges.message}</p>
              )}
            </div>
          </div>
        )}

        {/* Step 3: Project Details */}
        {currentStep === 3 && (
          <div className="space-y-6 animate-in fade-in duration-300">
            <div>
              <h3 className="text-xl font-semibold text-neutral-900 mb-4 flex items-center">
                <Calendar className="w-5 h-5 mr-2 text-innovation-600" />
                Project Details
              </h3>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="timeline" className="form-label">
                    Project Timeline *
                  </label>
                  <select
                    id="timeline"
                    {...register('timeline')}
                    className={cn(
                      'form-input',
                      errors.timeline && 'border-error-500 focus:ring-error-500'
                    )}
                    disabled={isSubmitting}
                  >
                    <option value="">Select timeline</option>
                    {timelines.map(timeline => (
                      <option key={timeline.value} value={timeline.value}>{timeline.label}</option>
                    ))}
                  </select>
                  {errors.timeline && (
                    <p className="form-error">{errors.timeline.message}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="budget" className="form-label">
                    Budget Range *
                  </label>
                  <select
                    id="budget"
                    {...register('budget')}
                    className={cn(
                      'form-input',
                      errors.budget && 'border-error-500 focus:ring-error-500'
                    )}
                    disabled={isSubmitting}
                  >
                    <option value="">Select budget range</option>
                    {budgets.map(budget => (
                      <option key={budget.value} value={budget.value}>{budget.label}</option>
                    ))}
                  </select>
                  {errors.budget && (
                    <p className="form-error">{errors.budget.message}</p>
                  )}
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="message" className="form-label">
                Project Description
              </label>
              <textarea
                id="message"
                rows={6}
                {...register('message')}
                className={cn(
                  'form-input resize-none',
                  errors.message && 'border-error-500 focus:ring-error-500'
                )}
                placeholder="Please describe your project in detail, including specific goals, technical requirements, expected outcomes, and any other relevant information..."
                disabled={isSubmitting}
              />
              {errors.message && (
                <p className="form-error">{errors.message.message}</p>
              )}
            </div>

            <div>
              <label className="form-label">
                <Upload className="w-4 h-4 mr-2 inline" />
                Supporting Documents (Optional)
              </label>
              <div className="border-2 border-dashed border-neutral-300 rounded-lg p-6 text-center hover:border-innovation-400 transition-colors">
                <input
                  type="file"
                  multiple
                  accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt"
                  onChange={handleFileUpload}
                  className="hidden"
                  id="file-upload"
                  disabled={isSubmitting}
                />
                <label htmlFor="file-upload" className="cursor-pointer">
                  <Upload className="w-12 h-12 text-neutral-400 mx-auto mb-3" />
                  <p className="text-neutral-600 mb-2">
                    Click to upload files or drag and drop
                  </p>
                  <p className="text-sm text-neutral-500">
                    PDF, DOC, XLS, PPT files (max 5MB each)
                  </p>
                </label>
              </div>

              {uploadedFiles.length > 0 && (
                <div className="mt-4 space-y-2">
                  <p className="text-sm font-medium text-neutral-700">Uploaded files:</p>
                  {uploadedFiles.map((file, index) => (
                    <div key={index} className="flex items-center justify-between bg-neutral-50 p-2 rounded">
                      <span className="text-sm text-neutral-600 truncate flex-1 mr-2">
                        {file.name} ({(file.size / 1024 / 1024).toFixed(1)}MB)
                      </span>
                      <button
                        type="button"
                        onClick={() => removeFile(index)}
                        className="text-red-500 hover:text-red-700"
                        disabled={isSubmitting}
                      >
                        <AlertCircle className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Step 4: Review & Submit */}
        {currentStep === 4 && (
          <div className="space-y-6 animate-in fade-in duration-300">
            <div>
              <h3 className="text-xl font-semibold text-neutral-900 mb-4 flex items-center">
                <CheckCircle className="w-5 h-5 mr-2 text-innovation-600" />
                Review & Submit
              </h3>

              <div className="bg-neutral-50 rounded-lg p-6 space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-medium text-neutral-900 mb-2">Contact Information</h4>
                    <div className="text-sm text-neutral-600 space-y-1">
                      <p><strong>Name:</strong> {watch('name')}</p>
                      <p><strong>Email:</strong> {watch('email')}</p>
                      <p><strong>Phone:</strong> {watch('phone')}</p>
                      <p><strong>Company:</strong> {watch('company')}</p>
                      {watch('jobTitle') && <p><strong>Title:</strong> {watch('jobTitle')}</p>}
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium text-neutral-900 mb-2">Project Details</h4>
                    <div className="text-sm text-neutral-600 space-y-1">
                      <p><strong>Company Size:</strong> {watch('companySize')} employees</p>
                      <p><strong>Industry:</strong> {watch('industry')}</p>
                      <p><strong>Timeline:</strong> {timelines.find(t => t.value === watch('timeline'))?.label}</p>
                      <p><strong>Budget:</strong> {budgets.find(b => b.value === watch('budget'))?.label}</p>
                    </div>
                  </div>
                </div>

                {watchedChallenges && watchedChallenges.length > 0 && (
                  <div>
                    <h4 className="font-medium text-neutral-900 mb-2">Challenges</h4>
                    <div className="flex flex-wrap gap-2">
                      {watchedChallenges.map((challenge: string, index: number) => (
                        <Badge key={index} variant="secondary" className="text-xs">
                          {challenge}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {watch('message') && (
                  <div>
                    <h4 className="font-medium text-neutral-900 mb-2">Project Description</h4>
                    <p className="text-sm text-neutral-600 bg-white p-3 rounded border">
                      {watch('message')}
                    </p>
                  </div>
                )}
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start space-x-2">
                  <Info className="w-5 h-5 text-blue-600 mt-0.5" />
                  <div className="text-sm text-blue-800">
                    <p className="font-medium mb-1">Response Guarantee</p>
                    <p>We'll review your comprehensive inquiry and respond within 24 hours with personalized recommendations and next steps.</p>
                  </div>
                </div>
              </div>
            </div>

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
                  I'd like to receive AI insights, case studies, and updates from Symbiotic7 Solutions.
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
                  and consent to Symbiotic7 Solutions processing my personal data to respond to my inquiry. *
                </label>
              </div>
              {errors.privacy && (
                <p className="form-error">{errors.privacy.message}</p>
              )}
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="flex justify-between pt-6 border-t">
          <Button
            type="button"
            variant="outline"
            onClick={prevStep}
            disabled={currentStep === 1 || isSubmitting}
            className="btn-outline"
          >
            Previous
          </Button>

          <div className="flex space-x-3">
            {currentStep < 4 ? (
              <Button
                type="button"
                onClick={nextStep}
                disabled={isSubmitting}
                className="btn-primary"
              >
                Next Step
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            ) : (
              <Button
                type="submit"
                disabled={isSubmitting}
                className="btn-primary px-8"
              >
                {isSubmitting ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Submitting...
                  </>
                ) : (
                  <>
                    <FileText className="mr-2 h-4 w-4" />
                    Submit Inquiry
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </form>
    </div>
  )
}