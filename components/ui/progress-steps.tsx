import { CheckCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Step {
  title: string
  description: string
  icon?: React.ComponentType<any>
}

interface ProgressStepsProps {
  steps: Step[]
  className?: string
}

export default function ProgressSteps({ steps, className }: ProgressStepsProps) {
  return (
    <div className={cn("max-w-4xl mx-auto", className)}>
      <div className="grid md:grid-cols-4 gap-8">
        {steps.map((step, index) => (
          <div key={index} className="relative">
            {/* Step Number/Icon */}
            <div className="flex items-center justify-center mb-4">
              <div className="w-16 h-16 bg-gradient-to-br from-innovation-500 to-deep-trust-600 rounded-full flex items-center justify-center text-white shadow-lg">
                {step.icon ? (
                  <step.icon className="w-8 h-8" />
                ) : (
                  <span className="text-xl font-bold">{index + 1}</span>
                )}
              </div>
            </div>

            {/* Step Content */}
            <div className="text-center">
              <h3 className="text-lg font-semibold text-neutral-900 mb-2">
                {step.title}
              </h3>
              <p className="text-sm text-neutral-600 leading-relaxed">
                {step.description}
              </p>
            </div>

            {/* Connection Line */}
            {index < steps.length - 1 && (
              <div className="hidden md:block absolute top-8 left-full w-full h-0.5 bg-gradient-to-r from-innovation-500 to-deep-trust-600 transform translate-x-4" />
            )}
          </div>
        ))}
      </div>

      {/* Mobile Progress Line */}
      <div className="md:hidden mt-8">
        <div className="relative">
          <div className="h-1 bg-neutral-200 rounded-full">
            <div className="h-1 bg-gradient-to-r from-innovation-500 to-deep-trust-600 rounded-full w-full"></div>
          </div>
          <div className="flex justify-between mt-2">
            {steps.map((_, index) => (
              <div
                key={index}
                className="w-4 h-4 bg-gradient-to-br from-innovation-500 to-deep-trust-600 rounded-full border-2 border-white shadow-md"
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}