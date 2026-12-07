import type * as React from 'react'

import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from 'cn'
import { Slot } from 'radix-ui'

const badgeVariants = cva(
    'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[0.7rem] tracking-wider uppercase',
    {
        defaultVariants: {
            variant: 'default',
        },
        variants: {
            variant: {
                default: 'bg-ink/80 backdrop-blur-md',
            },
        },
    }
)

function Badge({
    asChild = false,
    className,
    variant = 'default',
    ...props
}: React.ComponentProps<'span'> &
    VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
    const Comp = asChild ? Slot.Root : 'span'

    return (
        <Comp
            className={cn(badgeVariants({ variant }), className)}
            data-slot="badge"
            data-variant={variant}
            {...props}
        />
    )
}

export { Badge, badgeVariants }
