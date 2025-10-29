import { NextRequest } from 'next/server'
import { headers } from 'next/headers'
import { RateLimiterMemory } from 'rate-limiter-flexible'
import fs from 'fs/promises'
import path from 'path'
import type {
  LeadData,
  NewsletterSubscription,
  ConsultationBooking,
  ApiResponse,
  RateLimitConfig,
  RateLimitResult
} from '@/lib/types/api'

// Client IP detection
export function getClientIP(request: NextRequest): string {
  const headersList = headers()
  const forwarded = headersList.get('x-forwarded-for')
  const realIP = headersList.get('x-real-ip')
  const cfConnectingIP = headersList.get('cf-connecting-ip')

  return cfConnectingIP || realIP || forwarded?.split(',')[0] || '127.0.0.1'
}

// Rate limiting utilities
export function createRateLimiter(config: RateLimitConfig) {
  return new RateLimiterMemory({
    points: config.points,
    duration: config.duration,
    blockDuration: config.blockDuration,
  })
}

export async function checkRateLimit(
  rateLimiter: RateLimiterMemory,
  key: string
): Promise<RateLimitResult> {
  try {
    const result = await rateLimiter.consume(key)
    return {
      success: true,
      remainingPoints: result.remainingPoints,
      msBeforeNext: result.msBeforeNext,
      totalHits: (result as any).totalHits || 0
    }
  } catch (rejRes: any) {
    return {
      success: false,
      msBeforeNext: rejRes.msBeforeNext,
      totalHits: rejRes.totalHits
    }
  }
}

// File storage utilities
export async function readStorageFile<T>(filename: string, defaultValue: T): Promise<T> {
  try {
    const dataDir = path.join(process.cwd(), 'data')
    await fs.mkdir(dataDir, { recursive: true })

    const filePath = path.join(dataDir, filename)
    const data = await fs.readFile(filePath, 'utf-8')
    return JSON.parse(data)
  } catch (error) {
    // File doesn't exist or is invalid, return default value
    return defaultValue
  }
}

export async function writeStorageFile<T>(filename: string, data: T): Promise<void> {
  try {
    const dataDir = path.join(process.cwd(), 'data')
    await fs.mkdir(dataDir, { recursive: true })

    const filePath = path.join(dataDir, filename)
    await fs.writeFile(filePath, JSON.stringify(data, null, 2))
  } catch (error) {
    console.error(`Error writing storage file ${filename}:`, error)
    throw error
  }
}

// Lead management utilities
export async function saveLeadData(leadData: Omit<LeadData, 'id' | 'timestamp' | 'status' | 'assignedTo' | 'followUpDate' | 'notes'>): Promise<string> {
  const leads = await readStorageFile<LeadData[]>('leads.json', [])

  const lead: LeadData = {
    ...leadData,
    id: `lead_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    timestamp: new Date().toISOString(),
    status: 'new',
    assignedTo: null,
    followUpDate: null,
    notes: []
  }

  leads.push(lead)
  await writeStorageFile('leads.json', leads)

  return lead.id
}

export async function updateLeadStatus(leadId: string, status: LeadData['status']): Promise<boolean> {
  try {
    const leads = await readStorageFile<LeadData[]>('leads.json', [])
    const leadIndex = leads.findIndex(lead => lead.id === leadId)

    if (leadIndex === -1) return false

    leads[leadIndex].status = status
    await writeStorageFile('leads.json', leads)

    return true
  } catch (error) {
    console.error('Error updating lead status:', error)
    return false
  }
}

// Newsletter utilities
export async function saveNewsletterSubscription(subscriptionData: Omit<NewsletterSubscription, 'id' | 'timestamp' | 'status' | 'verified' | 'verificationToken' | 'unsubscribeToken' | 'subscriptionHistory'>): Promise<string> {
  const subscribers = await readStorageFile<NewsletterSubscription[]>('newsletter.json', [])

  // Check if already subscribed
  if (subscribers.find(sub => sub.email.toLowerCase() === subscriptionData.email.toLowerCase())) {
    throw new Error('Email already subscribed')
  }

  const subscription: NewsletterSubscription = {
    ...subscriptionData,
    id: `sub_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    timestamp: new Date().toISOString(),
    status: 'active',
    verified: false,
    verificationToken: Math.random().toString(36).substr(2, 32),
    unsubscribeToken: Math.random().toString(36).substr(2, 32),
    subscriptionHistory: [{
      action: 'subscribed',
      timestamp: new Date().toISOString(),
      source: subscriptionData.source,
      ip: subscriptionData.ip
    }]
  }

  subscribers.push(subscription)
  await writeStorageFile('newsletter.json', subscribers)

  return subscription.id
}

// Consultation utilities
export async function saveConsultationBooking(consultationData: Omit<ConsultationBooking, 'id' | 'timestamp' | 'status' | 'assignedTo' | 'notes' | 'followUpActions' | 'calendarInviteSent' | 'reminderSent'>): Promise<string> {
  const consultations = await readStorageFile<ConsultationBooking[]>('consultations.json', [])

  const consultation: ConsultationBooking = {
    ...consultationData,
    id: `consult_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    timestamp: new Date().toISOString(),
    status: 'pending',
    assignedTo: null,
    notes: [],
    followUpActions: [],
    calendarInviteSent: false,
    reminderSent: false
  }

  consultations.push(consultation)
  await writeStorageFile('consultations.json', consultations)

  return consultation.id
}

// Lead scoring
export function calculateLeadScore(leadData: {
  company?: string
  phone?: string
  budget?: string
  timeline?: string
  newsletter?: boolean
  howDidYouHear?: string
  projectDescription: string
}): { score: number; grade: 'A' | 'B' | 'C' | 'D'; priority: 'high' | 'medium' | 'low' } {
  let score = 0

  // Company presence (20 points)
  if (leadData.company) score += 20

  // Phone number (10 points)
  if (leadData.phone) score += 10

  // Budget indication (15-30 points)
  const budgetScores: Record<string, number> = {
    'under-10k': 15,
    '10k-25k': 20,
    '25k-50k': 25,
    '50k-100k': 30,
    'over-100k': 30,
    'prefer-not-to-say': 10
  }
  if (leadData.budget) score += budgetScores[leadData.budget] || 0

  // Timeline urgency (10-25 points)
  const timelineScores: Record<string, number> = {
    'immediate': 25,
    '1-3-months': 20,
    '3-6-months': 15,
    '6-12-months': 10,
    'over-12-months': 5,
    'exploring-options': 10
  }
  if (leadData.timeline) score += timelineScores[leadData.timeline] || 0

  // Newsletter subscription (5 points)
  if (leadData.newsletter) score += 5

  // Referral source (10 points)
  if (leadData.howDidYouHear === 'Referral') score += 10

  // Project description quality (5-15 points)
  const descLength = leadData.projectDescription.length
  if (descLength > 100) score += 15
  else if (descLength > 50) score += 10
  else if (descLength > 20) score += 5

  const finalScore = Math.min(score, 100)

  // Determine grade and priority
  let grade: 'A' | 'B' | 'C' | 'D'
  let priority: 'high' | 'medium' | 'low'

  if (finalScore >= 80) {
    grade = 'A'
    priority = 'high'
  } else if (finalScore >= 60) {
    grade = 'B'
    priority = 'high'
  } else if (finalScore >= 40) {
    grade = 'C'
    priority = 'medium'
  } else {
    grade = 'D'
    priority = 'low'
  }

  return { score: finalScore, grade, priority }
}

// Consultation priority calculation
export function calculateConsultationPriority(consultationData: {
  companySize: string
  timeline: string
  budget: string
  role: string
  howDidYouHear?: string
}): 'high' | 'medium' | 'normal' {
  let score = 0

  // Company size scoring
  const sizeScores: Record<string, number> = {
    '1000+': 30,
    '501-1000': 25,
    '201-500': 20,
    '51-200': 15,
    '11-50': 10,
    '1-10': 5
  }
  score += sizeScores[consultationData.companySize] || 0

  // Timeline urgency
  const timelineScores: Record<string, number> = {
    'Immediate': 25,
    'Within-1-Month': 20,
    '1-3-Months': 15,
    '3-6-Months': 10,
    'Just-Exploring': 5
  }
  score += timelineScores[consultationData.timeline] || 0

  // Budget indication
  const budgetScores: Record<string, number> = {
    '250k+': 25,
    '100k-250k': 20,
    '50k-100k': 15,
    '25k-50k': 10,
    '10k-25k': 5,
    'Under-10k': 3,
    'Prefer-Not-to-Say': 2
  }
  score += budgetScores[consultationData.budget] || 0

  // Role influence
  const roleScores: Record<string, number> = {
    'CEO/Founder': 20,
    'CTO/CIO': 18,
    'VP/Director': 15,
    'Manager': 10,
    'Team Lead': 8,
    'Consultant': 12,
    'Developer': 5,
    'Other': 5
  }
  score += roleScores[consultationData.role] || 0

  // Referral bonus
  if (consultationData.howDidYouHear === 'Referral') score += 10

  if (score >= 70) return 'high'
  if (score >= 45) return 'medium'
  return 'normal'
}

// Analytics utilities
export async function getLeadAnalytics() {
  const leads = await readStorageFile<LeadData[]>('leads.json', [])

  const totalLeads = leads.length
  const newLeads = leads.filter(lead => lead.status === 'new').length
  const qualifiedLeads = leads.filter(lead => ['qualified', 'converted'].includes(lead.status)).length
  const conversionRate = totalLeads > 0 ? (qualifiedLeads / totalLeads) * 100 : 0

  // Calculate average lead score
  const leadScores = leads.map(lead => calculateLeadScore(lead))
  const averageLeadScore = leadScores.length > 0
    ? leadScores.reduce((sum, lead) => sum + lead.score, 0) / leadScores.length
    : 0

  // Leads by source
  const leadsBySource = leads.reduce((acc, lead) => {
    const source = lead.leadSource || 'unknown'
    acc[source] = (acc[source] || 0) + 1
    return acc
  }, {} as Record<string, number>)

  // Leads by service
  const leadsByService = leads.reduce((acc, lead) => {
    const service = lead.service || 'unspecified'
    acc[service] = (acc[service] || 0) + 1
    return acc
  }, {} as Record<string, number>)

  // Monthly trends
  const monthlyTrends = leads.reduce((acc, lead) => {
    const date = new Date(lead.timestamp)
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
    acc[monthKey] = (acc[monthKey] || 0) + 1
    return acc
  }, {} as Record<string, number>)

  return {
    totalLeads,
    newLeads,
    qualifiedLeads,
    conversionRate,
    averageLeadScore,
    leadsBySource,
    leadsByService,
    monthlyTrends,
    lastUpdated: new Date().toISOString()
  }
}

export async function getNewsletterAnalytics() {
  const subscribers = await readStorageFile<NewsletterSubscription[]>('newsletter.json', [])

  const totalSubscribers = subscribers.length
  const activeSubscribers = subscribers.filter(sub => sub.status === 'active').length

  // Recent subscribers (last 30 days)
  const thirtyDaysAgo = new Date()
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
  const recentSubscribers = subscribers.filter(sub =>
    new Date(sub.timestamp) > thirtyDaysAgo
  ).length

  // Monthly trends
  const monthlyTrends = subscribers.reduce((acc, sub) => {
    const date = new Date(sub.timestamp)
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
    acc[monthKey] = (acc[monthKey] || 0) + 1
    return acc
  }, {} as Record<string, number>)

  // Top interests
  const interests = subscribers.reduce((acc, sub) => {
    if (sub.interests) {
      sub.interests.forEach(interest => {
        acc[interest] = (acc[interest] || 0) + 1
      })
    }
    return acc
  }, {} as Record<string, number>)

  const topInterests = Object.entries(interests)
    .sort(([,a], [,b]) => (b as number) - (a as number))
    .slice(0, 10)
    .map(([interest, count]) => ({
      interest,
      count,
      percentage: totalSubscribers > 0 ? ((count / totalSubscribers) * 100).toFixed(1) : '0'
    }))

  // Subscriber growth
  const currentMonth = new Date().getMonth()
  const previousMonth = currentMonth === 0 ? 11 : currentMonth - 1
  const currentYear = new Date().getFullYear()
  const previousYear = currentMonth === 0 ? currentYear - 1 : currentYear

  const currentMonthSubscribers = subscribers.filter(sub => {
    const date = new Date(sub.timestamp)
    return date.getMonth() === currentMonth && date.getFullYear() === currentYear
  }).length

  const previousMonthSubscribers = subscribers.filter(sub => {
    const date = new Date(sub.timestamp)
    return date.getMonth() === previousMonth && date.getFullYear() === previousYear
  }).length

  const growthRate = previousMonthSubscribers > 0
    ? ((currentMonthSubscribers - previousMonthSubscribers) / previousMonthSubscribers) * 100
    : 0

  return {
    totalSubscribers,
    activeSubscribers,
    recentSubscribers,
    monthlyTrends,
    topInterests,
    subscriberGrowth: {
      currentMonth: currentMonthSubscribers,
      previousMonth: previousMonthSubscribers,
      growthRate
    },
    lastUpdated: new Date().toISOString()
  }
}

export async function getConsultationAnalytics() {
  const consultations = await readStorageFile<ConsultationBooking[]>('consultations.json', [])

  const totalConsultations = consultations.length
  const pendingConsultations = consultations.filter(c => c.status === 'pending').length
  const completedConsultations = consultations.filter(c => c.status === 'completed').length
  const conversionRate = totalConsultations > 0 ? (completedConsultations / totalConsultations) * 100 : 0

  // Consultation types
  const consultationTypes = consultations.reduce((acc, consultation) => {
    const type = consultation.consultationType
    acc[type] = (acc[type] || 0) + 1
    return acc
  }, {} as Record<string, number>)

  // Timeline breakdown
  const timelineBreakdown = consultations.reduce((acc, consultation) => {
    const timeline = consultation.timeline
    acc[timeline] = (acc[timeline] || 0) + 1
    return acc
  }, {} as Record<string, number>)

  // Priority distribution
  const priorityDistribution = {
    high: consultations.filter(c => c.priority === 'high').length,
    medium: consultations.filter(c => c.priority === 'medium').length,
    normal: consultations.filter(c => c.priority === 'normal').length
  }

  // Booking trends
  const bookingTrends = consultations.reduce((acc, consultation) => {
    const date = new Date(consultation.timestamp)
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
    acc[monthKey] = (acc[monthKey] || 0) + 1
    return acc
  }, {} as Record<string, number>)

  return {
    totalConsultations,
    pendingConsultations,
    completedConsultations,
    conversionRate,
    consultationTypes,
    timelineBreakdown,
    priorityDistribution,
    bookingTrends,
    lastUpdated: new Date().toISOString()
  }
}

// Response formatting utilities
export function createSuccessResponse<T>(
  data: T,
  message?: string,
  meta?: Record<string, any>
): Response {
  return Response.json({
    success: true,
    data,
    message,
    meta: {
      timestamp: new Date().toISOString(),
      ...meta
    }
  })
}

export function createErrorResponse(
  error: string,
  statusCode: number = 500,
  details?: any[]
): Response {
  return Response.json({
    success: false,
    error,
    details,
    meta: {
      timestamp: new Date().toISOString()
    }
  }, { status: statusCode })
}

export function createRateLimitResponse(retryAfter: number): Response {
  return Response.json({
    success: false,
    error: 'Too many requests. Please try again later.',
    retryAfter
  }, {
    status: 429,
    headers: {
      'Retry-After': retryAfter.toString(),
      'X-RateLimit-Limit': '5',
      'X-RateLimit-Remaining': '0',
      'X-RateLimit-Reset': new Date(Date.now() + retryAfter * 1000).toISOString()
    }
  })
}

// Validation utilities
export function sanitizeInput(input: string): string {
  return input.trim().replace(/[<>]/g, '')
}

export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

export function validatePhone(phone: string): boolean {
  const phoneRegex = /^[\d\s\-\+\(\)]+$/
  return phoneRegex.test(phone) && phone.replace(/\D/g, '').length >= 10
}

export function validateName(name: string): boolean {
  const nameRegex = /^[a-zA-Z\s'-]+$/
  return nameRegex.test(name) && name.length >= 2 && name.length <= 100
}