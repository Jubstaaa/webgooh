import { Badge } from '@/components/ui/badge'

interface CategoryBadgeProps extends Omit<
    React.ComponentProps<typeof Badge>,
    'color'
> {
    color?: null | string | undefined
}

export function CategoryBadge({
    children,
    color,
    style,
    ...props
}: CategoryBadgeProps) {
    return (
        <Badge
            style={{
                borderColor: color ? `${color}66` : undefined,
                color: color ?? undefined,
                ...style,
            }}
            {...props}>
            {color ? (
                <span
                    aria-hidden
                    className="size-1.5 rounded-full"
                    style={{ backgroundColor: color }}
                />
            ) : null}
            <span className="text-paper/90">{children}</span>
        </Badge>
    )
}
