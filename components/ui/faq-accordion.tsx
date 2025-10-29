'use client'

import { useState } from 'react'
import { ChevronDown, ChevronUp } from 'lucide-react'
import { cn } from '@/lib/utils'

interface FAQItem {
  question: string
  answer: string
}

interface FAQAccordionProps {
  items: FAQItem[]
  className?: string
}

export default function FAQAccordion({ items, className }: FAQAccordionProps) {
  const [openItems, setOpenItems] = useState<number[]>([])

  const toggleItem = (index: number) => {
    setOpenItems(prev =>
      prev.includes(index)
        ? prev.filter(i => i !== index)
        : [...prev, index]
    )
  }

  return (
    <div className={cn('space-y-4', className)}>
      {items.map((item, index) => (
        <div
          key={index}
          className="border border-neutral-200 rounded-lg overflow-hidden transition-all duration-200 hover:border-neutral-300"
        >
          <button
            onClick={() => toggleItem(index)}
            className="w-full px-6 py-4 text-left flex items-center justify-between hover:bg-neutral-50 transition-colors duration-200"
          >
            <h3 className="font-semibold text-neutral-900 pr-4">{item.question}</h3>
            <div className={cn(
              "flex-shrink-0 transition-transform duration-200",
              openItems.includes(index) && "rotate-180"
            )}>
              <ChevronDown className="w-5 h-5 text-neutral-500" />
            </div>
          </button>

          <div className={cn(
            "overflow-hidden transition-all duration-300 ease-in-out",
            openItems.includes(index) ? "max-h-96" : "max-h-0"
          )}>
            <div className="px-6 pb-4">
              <div className="text-neutral-600 leading-relaxed">
                {item.answer}
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}