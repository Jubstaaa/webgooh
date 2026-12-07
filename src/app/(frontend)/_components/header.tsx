'use client'

import { cn } from 'cn'
import { Menu, X } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'

import { Button } from '@/components/ui/button'
import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '@/components/ui/collapsible'

import { Logo } from './logo'
import { mainNav } from './navigation'

interface MobileMenuProps extends NavProps {
    onNavigate: () => void
}

interface NavProps {
    isActive: (href: string) => boolean
}

export function Header() {
    const pathname = usePathname()
    const scrolled = useScrolled(12)
    const [open, setOpen] = useState(false)

    const closeMenu = () => {
        setOpen(false)
    }

    const isActive = (href: string) =>
        href === '/' ? pathname === '/' : pathname.startsWith(href)

    return (
        <Collapsible asChild onOpenChange={setOpen} open={open}>
            <header
                className={cn(
                    'fixed inset-x-0 top-0 z-50 transition-all duration-300',
                    scrolled
                        ? 'border-line bg-ink/80 border-b backdrop-blur-xl'
                        : 'border-b border-transparent'
                )}>
                <div className="container-x flex h-16 items-center justify-between">
                    <Logo />

                    <DesktopNav isActive={isActive} />

                    <div className="hidden md:block">
                        <Button asChild size="sm">
                            <Link href="/iletisim">Teklif Al</Link>
                        </Button>
                    </div>

                    <CollapsibleTrigger
                        aria-label="Menüyü aç/kapat"
                        className="border-line text-paper grid size-10 place-items-center rounded-xl border md:hidden">
                        {open ? (
                            <X className="size-5" />
                        ) : (
                            <Menu className="size-5" />
                        )}
                    </CollapsibleTrigger>
                </div>

                <MobileMenu isActive={isActive} onNavigate={closeMenu} />
            </header>
        </Collapsible>
    )
}

function DesktopNav({ isActive }: NavProps) {
    return (
        <nav className="hidden items-center gap-1 md:flex">
            {mainNav.map(item => (
                <Link
                    className={cn(
                        'rounded-full px-4 py-2 text-sm transition-colors',
                        isActive(item.href)
                            ? 'text-paper'
                            : 'text-muted hover:text-paper'
                    )}
                    href={item.href}
                    key={item.href}>
                    {item.label}
                </Link>
            ))}
        </nav>
    )
}

function MobileMenu({ isActive, onNavigate }: MobileMenuProps) {
    return (
        <CollapsibleContent className="bg-ink/95 border-line data-[state=closed]:animate-collapsible-up data-[state=open]:animate-collapsible-down overflow-hidden border-t backdrop-blur-xl duration-300 md:hidden">
            <div>
                <nav className="container-x flex flex-col gap-1 py-4">
                    {mainNav.map(item => (
                        <Link
                            className={cn(
                                'rounded-xl px-4 py-3 text-base transition-colors',
                                isActive(item.href)
                                    ? 'bg-surface text-paper'
                                    : 'text-muted hover:bg-surface/60 hover:text-paper'
                            )}
                            href={item.href}
                            key={item.href}
                            onClick={onNavigate}>
                            {item.label}
                        </Link>
                    ))}
                    <Button asChild className="mt-2">
                        <Link href="/iletisim" onClick={onNavigate}>
                            Teklif Al
                        </Link>
                    </Button>
                </nav>
            </div>
        </CollapsibleContent>
    )
}

function useScrolled(threshold: number) {
    const [scrolled, setScrolled] = useState(false)

    useEffect(() => {
        const onScroll = () => {
            setScrolled(window.scrollY > threshold)
        }
        onScroll()
        window.addEventListener('scroll', onScroll, { passive: true })

        return () => {
            window.removeEventListener('scroll', onScroll)
        }
    }, [threshold])

    return scrolled
}
