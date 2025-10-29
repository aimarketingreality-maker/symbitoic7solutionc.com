// Lead Management Types
export interface LeadData {
  id: string
  name: string
  email: string
  phone?: string
  company?: string
  service?: string
  budget?: string
  timeline?: string
  projectDescription: string
  newsletter?: boolean
  howDidYouHear?: string
  referralSource?: string
  consent: boolean
  leadSource: string
  campaign?: string
  keywords?: string
  ip: string
  userAgent: string
  timestamp: string
  status: 'new' | 'contacted' | 'qualified' | 'converted' | 'closed'
  leadScore?: number
  grade?: 'A' | 'B' | 'C' | 'D'
  priority?: 'high' | 'medium' | 'low'
  assignedTo?: string | null
  followUpDate?: string | null
  notes: LeadNote[]
}

export interface LeadNote {
  id: string
  content: string
  author: string
  timestamp: string
  type: 'call' | 'email' | 'meeting' | 'note'
}

export interface LeadAnalytics {
  totalLeads: number
  newLeads: number
  qualifiedLeads: number
  conversionRate: number
  averageLeadScore: number
  leadsBySource: Record<string, number>
  leadsByService: Record<string, number>
  monthlyTrends: Record<string, number>
  lastUpdated: string
}

// Service Types
export interface Service {
  id: string
  name: string
  title: string
  description: string
  fullDescription: string
  icon: string
  category: string
  price: {
    startingAt: number
    currency: string
    unit: 'project' | 'hour' | 'month'
  }
  duration: string
  features: string[]
  deliverables: string[]
  idealFor: string[]
  technologies: string[]
  featured: boolean
  popular: boolean
  tags: string[]
  roi?: {
    description: string
    timeframes: string[]
    examples: string[]
  }
  caseStudies?: string[]
  faqs?: {
    question: string
    answer: string
  }[]
  prerequisites?: string[]
  process?: {
    phase: string
    description: string
    duration: string
  }[]
  testimonials?: {
    quote: string
    author: string
    company: string
    role: string
  }[]
}

// Case Study Types
export interface CaseStudy {
  id: string
  title: string
  slug: string
  client: {
    name: string
    industry: string
    size: 'Startup' | 'SMB' | 'Mid-Market' | 'Enterprise'
    location: string
  }
  category: string
  services: string[]
  challenge: string
  solution: string
  implementation: string
  results: {
    metrics: {
      label: string
      value: string
      change?: string
      positive?: boolean
    }[]
    achievements: string[]
    testimonials: {
      quote: string
      author: string
      position: string
      company: string
    }[]
  }
  timeline: string
  duration: string
  team: string
  technologies: string[]
  featured: boolean
  published: string
  tags: string[]
  difficulty: 'Simple' | 'Moderate' | 'Complex' | 'Enterprise-Scale'
  investment: {
    range: string
    roi: string
  }
}

// Newsletter Types
export interface NewsletterSubscription {
  id: string
  email: string
  name?: string
  company?: string
  interests?: NewsletterInterest[]
  role?: NewsletterRole
  source: string
  utmSource?: string
  utmMedium?: string
  utmCampaign?: string
  ip?: string
  userAgent?: string
  timestamp: string
  status: 'active' | 'unsubscribed' | 'bounced'
  verified: boolean
  verificationToken: string
  unsubscribeToken: string
  subscriptionHistory: {
    action: 'subscribed' | 'unsubscribed' | 'bounced'
    timestamp: string
    source?: string
    ip?: string
  }[]
}

export type NewsletterInterest =
  | 'AI-Strategy'
  | 'Process-Automation'
  | 'Custom-Solutions'
  | 'Data-Analytics'
  | 'Machine-Learning'
  | 'Industry-Trends'
  | 'Case-Studies'
  | 'ROI-Tips'

export type NewsletterRole =
  | 'CEO/Founder'
  | 'CTO/CIO'
  | 'VP/Director'
  | 'Manager'
  | 'Team Lead'
  | 'Developer'
  | 'Consultant'
  | 'Other'

export interface NewsletterAnalytics {
  totalSubscribers: number
  activeSubscribers: number
  recentSubscribers: number
  monthlyTrends: Record<string, number>
  topInterests: {
    interest: string
    count: number
    percentage: string
  }[]
  subscriberGrowth: {
    currentMonth: number
    previousMonth: number
    growthRate: number
  }
  lastUpdated: string
}

// Consultation Types
export interface ConsultationBooking {
  id: string
  name: string
  email: string
  phone: string
  company: string
  role: ConsultationRole
  companySize: CompanySize
  industry: string
  consultationType: ConsultationType
  primaryGoals: string[]
  currentChallenges: string
  timeline: ConsultationTimeline
  budget: ConsultationBudget
  preferredDate?: string
  preferredTime: TimePreference
  timezone: string
  howDidYouHear: ReferralSource
  referralDetails?: string
  additionalInfo?: string
  consent: boolean
  marketingConsent: boolean
  leadSource: string
  ip: string
  userAgent: string
  timestamp: string
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'rescheduled'
  priority: 'high' | 'medium' | 'normal'
  assignedTo?: string | null
  notes: ConsultationNote[]
  followUpActions: ConsultationFollowUpAction[]
  calendarInviteSent: boolean
  reminderSent: boolean
}

export interface ConsultationNote {
  id: string
  content: string
  author: string
  timestamp: string
  type: 'preparation' | 'call' | 'follow-up' | 'internal'
}

export interface ConsultationFollowUpAction {
  id: string
  action: string
  assignedTo: string
  dueDate: string
  status: 'pending' | 'completed' | 'cancelled'
  completedAt?: string
}

export type ConsultationRole =
  | 'CEO/Founder'
  | 'CTO/CIO'
  | 'VP/Director'
  | 'Manager'
  | 'Team Lead'
  | 'Developer'
  | 'Consultant'
  | 'Other'

export type CompanySize =
  | '1-10'
  | '11-50'
  | '51-200'
  | '201-500'
  | '501-1000'
  | '1000+'

export type ConsultationType =
  | 'AI-Strategy-Session'
  | 'Technical-Assessment'
  | 'Process-Automation-Review'
  | 'Custom-Solution-Planning'

export type ConsultationTimeline =
  | 'Immediate'
  | 'Within-1-Month'
  | '1-3-Months'
  | '3-6-Months'
  | 'Just-Exploring'

export type ConsultationBudget =
  | 'Under-10k'
  | '10k-25k'
  | '25k-50k'
  | '50k-100k'
  | '100k-250k'
  | '250k+'
  | 'Prefer-Not-to-Say'

export type TimePreference =
  | 'Morning-9AM-12PM'
  | 'Afternoon-12PM-3PM'
  | 'Late-Afternoon-3PM-5PM'

export type ReferralSource =
  | 'Google'
  | 'LinkedIn'
  | 'Referral'
  | 'Social-Media'
  | 'Blog'
  | 'Podcast'
  | 'Other'

export interface ConsultationAnalytics {
  totalConsultations: number
  pendingConsultations: number
  completedConsultations: number
  conversionRate: number
  consultationTypes: Record<string, number>
  timelineBreakdown: Record<string, number>
  priorityDistribution: {
    high: number
    medium: number
    normal: number
  }
  averageConsultationValue: number
  bookingTrends: Record<string, number>
}

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  error?: string
  message?: string
  details?: any[]
  meta?: {
    timestamp: string
    processingTime?: string
    [key: string]: any
  }
}

export interface PaginatedResponse<T> {
  items: T[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
    hasNext: boolean
    hasPrev: boolean
  }
}

// Filter and Search Types
export interface ServiceFilters {
  category?: string
  featured?: boolean
  popular?: boolean
  minPrice?: number
  maxPrice?: number
  tag?: string
  search?: string
  sort?: 'price-asc' | 'price-desc' | 'name-asc' | 'featured'
  limit?: number
}

export interface CaseStudyFilters {
  category?: string
  industry?: string
  clientSize?: string
  featured?: boolean
  difficulty?: string
  tag?: string
  search?: string
  sort?: 'published-desc' | 'published-asc' | 'title-asc' | 'difficulty'
  limit?: number
}

// Rate Limiting Types
export interface RateLimitConfig {
  points: number
  duration: number
  blockDuration?: number
}

export interface RateLimitResult {
  success: boolean
  remainingPoints?: number
  msBeforeNext?: number
  totalHits?: number
}

// Environment Variable Types
export interface EnvConfig {
  RESEND_API_KEY: string
  RESEND_FROM_EMAIL: string
  RESEND_FROM_NAME: string
  NEWSLETTER_API_KEY: string
  CONSULTATION_API_KEY: string
  LEAD_MANAGEMENT_API_KEY: string
  SUPPORT_EMAIL: string
  SALES_EMAIL: string
  SUPPORT_PHONE: string
  RATE_LIMIT_CONTACT_REQUESTS: string
  RATE_LIMIT_CONTACT_WINDOW: string
  RATE_LIMIT_NEWSLETTER_REQUESTS: string
  RATE_LIMIT_CONSULTATION_REQUESTS: string
  RATE_LIMIT_CONSULTATION_WINDOW: string
  ENABLE_NEWSLETTER_SUBSCRIPTION: string
  ENABLE_CONSULTATION_BOOKING: string
  ENABLE_LEAD_SCORING: string
  ENABLE_RATE_LIMITING: string
  AVERAGE_CLIENT_ROI: string
  YEARS_OF_EXPERIENCE: string
  RESPONSE_TIME_HOURS: string
  CONSULTATION_RESPONSE_TIME_HOURS: string
}