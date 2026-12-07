import type * as React from 'react'

import { cn } from 'cn'

function Input({ className, type, ...props }: React.ComponentProps<'input'>) {
    return (
        <input
            className={cn(
                'border-line bg-surface/40 text-paper placeholder:text-faint focus:border-brand/60 focus:ring-brand/20 aria-invalid:border-destructive/60 w-full min-w-0 rounded-xl border px-4 py-3 text-sm transition-colors focus:ring-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50',
                className
            )}
            data-slot="input"
            type={type}
            {...props}
        />
    )
}

export { Input }
