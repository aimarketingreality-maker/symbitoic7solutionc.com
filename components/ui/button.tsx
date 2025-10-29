import * as React from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center whitespace-nowrap rounded-lg text-sm font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        default: 'bg-deep-trust-600 text-white hover:bg-deep-trust-700 focus-visible:ring-deep-trust-500 shadow-soft hover:shadow-medium',
        destructive: 'bg-error-600 text-white hover:bg-error-700 focus-visible:ring-error-500',
        outline: 'border border-neutral-300 bg-white hover:bg-neutral-50 focus-visible:ring-neutral-500',
        secondary: 'bg-neutral-100 text-neutral-900 hover:bg-neutral-200 focus-visible:ring-neutral-500',
        ghost: 'text-neutral-700 hover:bg-neutral-100 focus-visible:ring-neutral-500',
        link: 'text-deep-trust-600 underline-offset-4 hover:underline focus-visible:ring-deep-trust-500',
        innovation: 'bg-innovation-500 text-white hover:bg-innovation-600 focus-visible:ring-innovation-500 shadow-glow-innovation hover:shadow-medium',
        premium: 'bg-premium-500 text-white hover:bg-premium-600 focus-visible:ring-premium-500 shadow-glow-premium hover:shadow-medium',
      },
      size: {
        default: 'h-10 px-4 py-2',
        sm: 'h-9 rounded-md px-3',
        lg: 'h-12 rounded-xl px-6 text-base',
        icon: 'h-10 w-10',
        'icon-sm': 'h-9 w-9 rounded-md',
        'icon-lg': 'h-12 w-12 rounded-xl',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  }
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button'
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    )
  }
)
Button.displayName = 'Button'

export { Button, buttonVariants }