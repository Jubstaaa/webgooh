import type * as React from 'react'

import { cn } from 'cn'
import { ChevronDownIcon } from 'lucide-react'

type NativeSelectProps = Omit<React.ComponentProps<'select'>, 'size'> & {
    size?: 'default' | 'sm'
}

function NativeSelect({
    className,
    size = 'default',
    ...props
}: NativeSelectProps) {
    return (
        <div
            className={cn(
                'group/native-select relative w-full has-[select:disabled]:opacity-50',
                className
            )}
            data-size={size}
            data-slot="native-select-wrapper">
            <select
                className="border-line bg-surface/40 text-paper placeholder:text-faint focus:border-brand/60 focus:ring-brand/20 aria-invalid:border-destructive/60 w-full appearance-none rounded-xl border px-4 py-3 pr-10 text-sm transition-colors focus:ring-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                data-size={size}
                data-slot="native-select"
                {...props}
            />
            <ChevronDownIcon
                aria-hidden="true"
                className="text-muted pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 select-none"
                data-slot="native-select-icon"
            />
        </div>
    )
}

function NativeSelectOptGroup({
    className,
    ...props
}: React.ComponentProps<'optgroup'>) {
    return (
        <optgroup
            className={cn('bg-surface text-paper', className)}
            data-slot="native-select-optgroup"
            {...props}
        />
    )
}

function NativeSelectOption({
    className,
    ...props
}: React.ComponentProps<'option'>) {
    return (
        <option
            className={cn('bg-surface text-paper', className)}
            data-slot="native-select-option"
            {...props}
        />
    )
}

export { NativeSelect, NativeSelectOptGroup, NativeSelectOption }
