'use client'

import { Search } from 'lucide-react'

interface ServiceFiltersProps {
  categories: Array<{ id: string; label: string; count: number }>
  selectedCategory: string
  searchTerm: string
  onCategoryChange: (category: string) => void
  onSearchChange: (term: string) => void
}

export default function ServiceFilters({
  categories,
  selectedCategory,
  searchTerm,
  onCategoryChange,
  onSearchChange
}: ServiceFiltersProps) {
  return (
    <div className="max-w-4xl mx-auto mb-12">
      <div className="flex flex-col md:flex-row gap-4 items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-neutral-400" />
          <input
            type="text"
            placeholder="Search services..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-neutral-300 rounded-lg focus:ring-2 focus:ring-deep-trust-500 focus:border-transparent"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {categories.map(category => (
            <button
              key={category.id}
              onClick={() => onCategoryChange(category.id)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                selectedCategory === category.id
                  ? 'bg-deep-trust-600 text-white'
                  : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
              }`}
            >
              {category.label} ({category.count})
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}