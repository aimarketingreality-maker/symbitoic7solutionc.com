import { Star } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Testimonial {
  name: string
  company: string
  role: string
  content: string
  rating: number
}

interface TestimonialCardProps {
  testimonial: Testimonial
  className?: string
}

export default function TestimonialCard({ testimonial, className }: TestimonialCardProps) {
  return (
    <div className={cn(
      "bg-white rounded-xl shadow-lg border border-neutral-200 p-6 hover:shadow-xl transition-shadow duration-300",
      className
    )}>
      {/* Rating */}
      <div className="flex items-center mb-4">
        {[...Array(5)].map((_, i) => (
          <Star
            key={i}
            className={cn(
              "w-5 h-5",
              i < testimonial.rating
                ? "text-premium-400 fill-current"
                : "text-neutral-300"
            )}
          />
        ))}
      </div>

      {/* Content */}
      <blockquote className="text-neutral-700 leading-relaxed mb-6 italic">
        "{testimonial.content}"
      </blockquote>

      {/* Author */}
      <div className="flex items-center">
        <div className="w-12 h-12 bg-gradient-to-br from-innovation-500 to-deep-trust-600 rounded-full flex items-center justify-center text-white font-bold text-lg mr-4">
          {testimonial.name.split(' ').map(n => n[0]).join('')}
        </div>
        <div>
          <div className="font-semibold text-neutral-900">{testimonial.name}</div>
          <div className="text-sm text-neutral-600">{testimonial.role}</div>
          <div className="text-sm text-innovation-600 font-medium">{testimonial.company}</div>
        </div>
      </div>
    </div>
  )
}