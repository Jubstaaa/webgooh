'use client'

import { reportRenderError } from '@jubstaa/glitchtip/next'
import Link from 'next/link'
import { useEffect } from 'react'

import { StatusMessage } from '@/components/status-message'
import { Button } from '@/components/ui/button'

export interface ErrorBoundaryProps {
    error: unknown
    retry: () => void
}

export function ErrorMessage({ error, retry }: ErrorBoundaryProps) {
    useEffect(() => {
        reportRenderError(error)
    }, [error])

    return (
        <StatusMessage
            code="500"
            description="Sayfa yüklenirken beklenmeyen bir hata oluştu. Lütfen tekrar deneyin."
            title="Bir şeyler ters gitti">
            <Button onClick={retry} type="button">
                Tekrar dene
            </Button>
            <Button asChild variant="outline">
                <Link href="/">Ana sayfaya dön</Link>
            </Button>
        </StatusMessage>
    )
}
