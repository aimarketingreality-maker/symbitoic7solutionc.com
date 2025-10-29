import { z } from 'zod'

export const contactFormSchema = z.object({
  name: z
    .string()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must be less than 100 characters')
    .regex(/^[a-zA-Z\s'-]+$/, 'Name can only contain letters, spaces, hyphens, and apostrophes'),

  email: z
    .string()
    .min(1, 'Email is required')
    .email('Invalid email address')
    .max(254, 'Email must be less than 254 characters'),

  phone: z
    .string()
    .optional()
    .refine(
      (phone) => {
        if (!phone) return true // Optional field
        const phoneRegex = /^\+?[\d\s-()]+$/
        return phoneRegex.test(phone) && phone.replace(/\D/g, '').length >= 10
      },
      'Please enter a valid phone number'
    ),

  company: z
    .string()
    .max(100, 'Company name must be less than 100 characters')
    .optional(),

  service: z
    .enum([
      'ai-automation',
      'process-optimization',
      'digital-transformation',
      'change-management',
      'consulting',
      'other'
    ], {
      errorMap: () => ({ message: 'Please select a valid service' })
    }),

  message: z
    .string()
    .min(10, 'Message must be at least 10 characters')
    .max(2000, 'Message must be less than 2000 characters')
    .trim(),

  newsletter: z
    .boolean()
    .default(false),

  privacy: z
    .boolean()
    .refine(
      (val) => val === true,
      'You must agree to the privacy policy'
    ),
})

export type ContactFormData = z.infer<typeof contactFormSchema>

export const consultationFormSchema = z.object({
  name: z
    .string()
    .min(2, 'Name must be at least 2 characters')
    .max(100, 'Name must be less than 100 characters'),

  email: z
    .string()
    .min(1, 'Email is required')
    .email('Invalid email address'),

  phone: z
    .string()
    .min(10, 'Phone number is required')
    .regex(/^\+?[\d\s-()]+$/, 'Please enter a valid phone number'),

  company: z
    .string()
    .min(2, 'Company name is required')
    .max(100, 'Company name must be less than 100 characters'),

  jobTitle: z
    .string()
    .max(100, 'Job title must be less than 100 characters')
    .optional(),

  companySize: z
    .enum(['1-10', '11-50', '51-200', '201-500', '501-1000', '1000+'], {
      errorMap: () => ({ message: 'Please select company size' })
    }),

  industry: z
    .string()
    .min(2, 'Industry is required')
    .max(100, 'Industry must be less than 100 characters'),

  currentChallenges: z
    .array(z.string())
    .min(1, 'Please select at least one challenge'),

  timeline: z
    .enum(['immediately', '1-3-months', '3-6-months', '6-12-months', 'just-exploring'], {
      errorMap: () => ({ message: 'Please select a timeline' })
    }),

  budget: z
    .enum(['under-10k', '10k-25k', '25k-50k', '50k-100k', 'over-100k', 'not-sure'], {
      errorMap: () => ({ message: 'Please select a budget range' })
    }),

  message: z
    .string()
    .max(2000, 'Message must be less than 2000 characters')
    .trim()
    .optional(),

  newsletter: z
    .boolean()
    .default(false),

  privacy: z
    .boolean()
    .refine(
      (val) => val === true,
      'You must agree to the privacy policy'
    ),
})

export type ConsultationFormData = z.infer<typeof consultationFormSchema>

export const newsletterSchema = z.object({
  email: z
    .string()
    .min(1, 'Email is required')
    .email('Invalid email address'),

  firstName: z
    .string()
    .max(50, 'First name must be less than 50 characters')
    .optional(),

  interests: z
    .array(z.string())
    .optional(),
})

export type NewsletterFormData = z.infer<typeof newsletterSchema>