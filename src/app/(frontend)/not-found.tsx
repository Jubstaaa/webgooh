import Link from 'next/link'

import { StatusMessage } from '@/components/status-message'
import { Button } from '@/components/ui/button'

export default function NotFound() {
    return (
        <StatusMessage
            code="404"
            description="Aradığınız sayfa taşınmış ya da hiç var olmamış olabilir."
            title="Sayfa bulunamadı">
            <Button asChild>
                <Link href="/">Ana sayfaya dön</Link>
            </Button>
        </StatusMessage>
    )
}
