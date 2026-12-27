import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/lib/utils'

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors',
  {
    variants: {
      variant: {
        default:
          'border-indigo-200/80 bg-indigo-50/90 text-indigo-700 dark:border-indigo-800/80 dark:bg-indigo-950/60 dark:text-indigo-300',
        teal:
          'border-teal-200/80 bg-teal-50/90 text-teal-700 dark:border-teal-800/80 dark:bg-teal-950/50 dark:text-teal-300',
        secondary:
          'border-border bg-muted/80 text-muted-foreground',
        success:
          'border-emerald-200/80 bg-emerald-50/90 text-emerald-700 dark:border-emerald-800/80 dark:bg-emerald-950/50 dark:text-emerald-300',
        warning:
          'border-amber-200/80 bg-amber-50/90 text-amber-700 dark:border-amber-800/80 dark:bg-amber-950/50 dark:text-amber-300',
        destructive:
          'border-red-200/80 bg-red-50/90 text-red-700 dark:border-red-800/80 dark:bg-red-950/50 dark:text-red-300',
        outline:
          'border-border bg-card/70 text-foreground',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />
}
