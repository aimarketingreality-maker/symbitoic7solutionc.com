import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const badgeVariants = cva(
  'inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
  {
    variants: {
      variant: {
        default:
          'border-transparent bg-deep-trust-600 text-white hover:bg-deep-trust-700',
        secondary:
          'border-transparent bg-neutral-100 text-neutral-900 hover:bg-neutral-200',
        destructive:
          'border-transparent bg-error-600 text-white hover:bg-error-700',
        outline: 'text-neutral-950 border-neutral-200',
        innovation:
          'border-transparent bg-innovation-100 text-innovation-800 hover:bg-innovation-200',
        premium:
          'border-transparent bg-premium-100 text-premium-800 hover:bg-premium-200',
        success:
          'border-transparent bg-success-100 text-success-800 hover:bg-success-200',
        warning:
          'border-transparent bg-warning-100 text-warning-800 hover:bg-warning-200',
        error:
          'border-transparent bg-error-100 text-error-800 hover:bg-error-200',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  )
}

export { Badge, badgeVariants }