import type * as React from 'react'

import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from 'cn'
import { Slot } from 'radix-ui'

const buttonVariants = cva(
    'focus-visible:ring-accent focus-visible:ring-offset-ink inline-flex shrink-0 items-center justify-center gap-2 rounded-full font-medium whitespace-nowrap transition-all duration-200 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50',
    {
        defaultVariants: {
            size: 'default',
            variant: 'default',
        },
        variants: {
            size: {
                default: 'h-11 px-6 text-sm',
                icon: 'size-11',
                lg: 'h-13 px-8 text-base',
                sm: 'h-9 px-4 text-sm',
            },
            variant: {
                default:
                    'bg-brand-deep text-paper shadow-brand/60 hover:bg-brand shadow-[0_8px_30px_-8px] hover:-translate-y-0.5',
                ghost: 'text-muted hover:text-paper hover:bg-surface/60',
                outline:
                    'border-line bg-surface/40 text-paper hover:border-brand/60 hover:bg-surface border',
            },
        },
    }
)

function Button({
    asChild = false,
    className,
    size = 'default',
    variant = 'default',
    ...props
}: React.ComponentProps<'button'> &
    VariantProps<typeof buttonVariants> & {
        asChild?: boolean
    }) {
    const Comp = asChild ? Slot.Root : 'button'

    return (
        <Comp
            className={cn(buttonVariants({ className, size, variant }))}
            data-size={size}
            data-slot="button"
            data-variant={variant}
            {...props}
        />
    )
}

export { Button, buttonVariants }
