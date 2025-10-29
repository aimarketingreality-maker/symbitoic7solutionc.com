'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ArrowRight,
  Calendar,
  Building,
  Users,
  Clock,
  TrendingUp,
  Award,
  Target,
  BarChart3,
  PieChart,
  Activity,
  CheckCircle2,
  Quote,
  Share2,
  Download,
  Mail,
  Phone,
  ChevronLeft,
  ChevronRight,
  Star,
  Lightbulb,
  Zap,
  Shield,
  Globe
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import Link from 'next/link'

interface CaseStudyDetailProps {
  caseStudy: {
    title: string
    description: string
    client: string
    industry: string
    category: string
    services: string[]
    duration: string
    teamSize: string
    challenge: string
    solution: string
    results: string[]
    metrics: Array<{ label: string; value: string; improvement?: string }>
    technologies: string[]
    testimonial: {
      quote: string
      author: string
      position: string
      company: string
    }
    featuredImage: string
    gallery?: string[]
    publishedAt: Date
    slug: string
  }
  relatedCaseStudies?: any[]
}

const CaseStudyDetail = ({ caseStudy, relatedCaseStudies = [] }: CaseStudyDetailProps) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [showContactForm, setShowContactForm] = useState(false)

  const nextImage = () => {
    if (caseStudy.gallery && caseStudy.gallery.length > 0) {
      setCurrentImageIndex((prev) =>
        prev === caseStudy.gallery!.length - 1 ? 0 : prev + 1
      )
    }
  }

  const prevImage = () => {
    if (caseStudy.gallery && caseStudy.gallery.length > 0) {
      setCurrentImageIndex((prev) =>
        prev === 0 ? caseStudy.gallery!.length - 1 : prev - 1
      )
    }
  }

  const currentImage = caseStudy.gallery?.[currentImageIndex] || caseStudy.featuredImage

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-deep-trust-50 via-white to-innovation-50">
        <div className="absolute inset-0 bg-dots opacity-5"></div>
        <div className="container-custom section relative">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
            >
              <Badge className="mb-4 badge-primary">
                <Building className="w-4 h-4 mr-2" />
                {caseStudy.industry}
              </Badge>
              <h1 className="text-3xl lg:text-5xl font-bold text-neutral-900 leading-tight mb-6">
                {caseStudy.title}
              </h1>
              <p className="text-xl text-neutral-600 leading-relaxed mb-8 font-serif">
                {caseStudy.description}
              </p>

              <div className="flex items-center space-x-6 mb-8">
                <div className="flex items-center space-x-2">
                  <div className="w-12 h-12 bg-gradient-to-br from-deep-trust-100 to-innovation-100 rounded-lg flex items-center justify-center">
                    <span className="text-deep-trust-600 font-bold">
                      {caseStudy.client.charAt(0)}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-neutral-900">{caseStudy.client}</h3>
                    <p className="text-sm text-neutral-600">{caseStudy.industry}</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-8">
                <div className="flex items-center space-x-3">
                  <Clock className="h-5 w-5 text-deep-trust-600" />
                  <div>
                    <p className="text-sm text-neutral-500">Duration</p>
                    <p className="font-medium text-neutral-900">{caseStudy.duration}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <Users className="h-5 w-5 text-innovation-500" />
                  <div>
                    <p className="text-sm text-neutral-500">Team Size</p>
                    <p className="font-medium text-neutral-900">{caseStudy.teamSize}</p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <Button className="btn-innovation">
                  Schedule Similar Project
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
                <Button variant="outline" className="btn-outline">
                  <Download className="mr-2 h-4 w-4" />
                  Download PDF
                </Button>
                <Button variant="outline" className="btn-outline">
                  <Share2 className="mr-2 h-4 w-4" />
                  Share
                </Button>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative"
            >
              <div className="aspect-video bg-gradient-to-br from-deep-trust-600 to-innovation-500 rounded-xl overflow-hidden relative">
                <img
                  src={currentImage}
                  alt={caseStudy.title}
                  className="w-full h-full object-cover"
                />
                {caseStudy.gallery && caseStudy.gallery.length > 1 && (
                  <>
                    <button
                      onClick={prevImage}
                      className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white/80 hover:bg-white/90 rounded-full p-2 transition-colors"
                    >
                      <ChevronLeft className="h-5 w-5 text-neutral-700" />
                    </button>
                    <button
                      onClick={nextImage}
                      className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white/80 hover:bg-white/90 rounded-full p-2 transition-colors"
                    >
                      <ChevronRight className="h-5 w-5 text-neutral-700" />
                    </button>
                    <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
                      {caseStudy.gallery.map((_, index) => (
                        <button
                          key={index}
                          onClick={() => setCurrentImageIndex(index)}
                          className={`w-2 h-2 rounded-full transition-colors ${
                            index === currentImageIndex ? 'bg-white' : 'bg-white/50'
                          }`}
                        />
                      ))}
                    </div>
                  </>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Key Results */}
      <section className="section bg-white">
        <div className="container-custom">
          <div className="text-center mb-12">
            <Badge className="mb-4 badge-premium">
              <TrendingUp className="w-4 h-4 mr-2" />
              Key Results
            </Badge>
            <h2 className="text-3xl lg:text-4xl font-bold text-neutral-900 mb-4">
              Exceptional Outcomes Achieved
            </h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            {caseStudy.metrics.map((metric, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
              >
                <Card className="text-center card-hover">
                  <CardContent className="p-6">
                    <div className="text-4xl font-bold gradient-text mb-2">
                      {metric.value}
                    </div>
                    <h3 className="font-semibold text-neutral-900 mb-1">
                      {metric.label}
                    </h3>
                    {metric.improvement && (
                      <p className="text-sm text-neutral-600">
                        {metric.improvement}
                      </p>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {caseStudy.results.map((result, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
              >
                <Card className="card-hover">
                  <CardContent className="p-6">
                    <div className="flex items-start space-x-3">
                      <CheckCircle2 className="h-6 w-6 text-success-500 mt-1 flex-shrink-0" />
                      <p className="text-neutral-700 font-medium">{result}</p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Challenge and Solution */}
      <section className="section bg-neutral-50">
        <div className="container-custom">
          <div className="grid lg:grid-cols-2 gap-12">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <Card className="h-full">
                <CardContent className="p-8">
                  <div className="flex items-center space-x-3 mb-6">
                    <div className="w-12 h-12 bg-error-100 rounded-lg flex items-center justify-center">
                      <Target className="h-6 w-6 text-error-600" />
                    </div>
                    <h3 className="text-2xl font-bold text-neutral-900">The Challenge</h3>
                  </div>
                  <p className="text-neutral-700 leading-relaxed">
                    {caseStudy.challenge}
                  </p>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <Card className="h-full">
                <CardContent className="p-8">
                  <div className="flex items-center space-x-3 mb-6">
                    <div className="w-12 h-12 bg-success-100 rounded-lg flex items-center justify-center">
                      <Lightbulb className="h-6 w-6 text-success-600" />
                    </div>
                    <h3 className="text-2xl font-bold text-neutral-900">Our Solution</h3>
                  </div>
                  <p className="text-neutral-700 leading-relaxed">
                    {caseStudy.solution}
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Technologies Used */}
      <section className="section bg-white">
        <div className="container-custom">
          <div className="text-center mb-12">
            <Badge className="mb-4 badge-innovation">
              <Zap className="w-4 h-4 mr-2" />
              Technology Stack
            </Badge>
            <h2 className="text-3xl lg:text-4xl font-bold text-neutral-900 mb-4">
              Cutting-Edge Technologies
            </h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {caseStudy.technologies.map((tech, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.05 }}
              >
                <Card className="card-hover text-center">
                  <CardContent className="p-4">
                    <div className="w-16 h-16 bg-gradient-to-br from-deep-trust-100 to-innovation-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                      <Globe className="h-8 w-8 text-deep-trust-600" />
                    </div>
                    <h4 className="font-semibold text-neutral-900">{tech}</h4>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Client Testimonial */}
      {caseStudy.testimonial && (
        <section className="section bg-gradient-to-r from-deep-trust-600 to-innovation-600 text-white">
          <div className="container-custom">
            <div className="max-w-4xl mx-auto text-center">
              <Quote className="h-12 w-12 text-yellow-400 mx-auto mb-6" />
              <blockquote className="text-2xl lg:text-3xl font-light mb-8 italic">
                "{caseStudy.testimonial.quote}"
              </blockquote>
              <div className="flex items-center justify-center space-x-4">
                <div className="w-16 h-16 bg-yellow-400 rounded-full flex items-center justify-center text-deep-trust-900 font-bold text-xl">
                  {caseStudy.testimonial.author.charAt(0)}
                </div>
                <div className="text-left">
                  <div className="font-semibold text-white text-lg">
                    {caseStudy.testimonial.author}
                  </div>
                  <div className="text-white/80">
                    {caseStudy.testimonial.position}
                  </div>
                  <div className="text-yellow-400 font-medium">
                    {caseStudy.testimonial.company}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Services Delivered */}
      <section className="section bg-neutral-50">
        <div className="container-custom">
          <div className="text-center mb-12">
            <Badge className="mb-4 badge-premium">
              <Award className="w-4 h-4 mr-2" />
              Services Delivered
            </Badge>
            <h2 className="text-3xl lg:text-4xl font-bold text-neutral-900 mb-4">
              Comprehensive Solutions
            </h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {caseStudy.services.map((service, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
              >
                <Card className="card-hover">
                  <CardContent className="p-6 text-center">
                    <div className="w-16 h-16 bg-gradient-to-br from-premium-100 to-innovation-100 rounded-lg flex items-center justify-center mx-auto mb-4">
                      <Star className="h-8 w-8 text-premium-600" />
                    </div>
                    <h3 className="font-semibold text-neutral-900 mb-2">{service}</h3>
                    <p className="text-sm text-neutral-600">
                      Expert implementation and strategic guidance
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Related Case Studies */}
      {relatedCaseStudies.length > 0 && (
        <section className="section bg-white">
          <div className="container-custom">
            <div className="text-center mb-12">
              <Badge className="mb-4 badge-primary">
                <BarChart3 className="w-4 h-4 mr-2" />
                Related Success Stories
              </Badge>
              <h2 className="text-3xl lg:text-4xl font-bold text-neutral-900 mb-4">
                Similar Transformations
              </h2>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {relatedCaseStudies.slice(0, 3).map((study, index) => (
                <motion.div
                  key={study._id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                >
                  <Card className="card-hover overflow-hidden">
                    <div className="aspect-video bg-gradient-to-br from-deep-trust-100 to-innovation-100"></div>
                    <CardContent className="p-6">
                      <Badge className="badge-primary text-xs mb-3">
                        {study.industry}
                      </Badge>
                      <h3 className="text-xl font-bold text-neutral-900 mb-2">
                        {study.title}
                      </h3>
                      <p className="text-neutral-600 text-sm mb-4 line-clamp-3">
                        {study.description}
                      </p>
                      <Link href={`/case-studies/${study.slug}`}>
                        <Button variant="ghost" className="p-0 h-auto text-deep-trust-600 hover:text-deep-trust-700">
                          Read Case Study
                          <ArrowRight className="ml-2 h-4 w-4" />
                        </Button>
                      </Link>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA Section */}
      <section className="section bg-gradient-to-r from-deep-trust-600 to-innovation-600 text-white">
        <div className="container-custom">
          <div className="text-center max-w-4xl mx-auto">
            <Badge className="bg-white/20 text-white border-white/30 mb-4">
              <Target className="w-4 h-4 mr-2" />
              Start Your Transformation
            </Badge>
            <h2 className="text-3xl lg:text-4xl font-bold mb-6">
              Ready to Achieve Similar Results?
            </h2>
            <p className="text-xl text-white/90 mb-8">
              Let's discuss how we can help you achieve transformative results for your business.
              Schedule a free consultation with our expert team.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-8">
              <Button size="lg" className="bg-white text-deep-trust-600 hover:bg-white/90 text-lg">
                Schedule Free Consultation
                <Calendar className="ml-2 h-5 w-5" />
              </Button>
              <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10 text-lg">
                <Phone className="mr-2 h-5 w-5" />
                Call (555) 123-4567
              </Button>
            </div>

            <div className="flex items-center justify-center space-x-8 text-sm">
              <div className="flex items-center space-x-2">
                <Shield className="h-4 w-4 text-yellow-400" />
                <span>Confidential consultation</span>
              </div>
              <div className="flex items-center space-x-2">
                <Clock className="h-4 w-4 text-yellow-400" />
                <span>24-hour response</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle2 className="h-4 w-4 text-yellow-400" />
                <span>No obligation</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default CaseStudyDetail