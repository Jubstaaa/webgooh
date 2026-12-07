import type * as React from 'react'

import { cn } from 'cn'

function Textarea({ className, ...props }: React.ComponentProps<'textarea'>) {
    return (
        <textarea
            className={cn(
                'border-line bg-surface/40 text-paper placeholder:text-faint focus:border-brand/60 focus:ring-brand/20 aria-invalid:border-destructive/60 flex min-h-32 w-full resize-none rounded-xl border px-4 py-3 text-sm transition-colors focus:ring-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50',
                className
            )}
            data-slot="textarea"
            {...props}
        />
    )
}

export { Textarea }
