import type { Metadata } from 'next'

import { SITE_URL } from '@/lib/site.mjs'

import { type MediaLike, mediaUrl } from './media'

interface BuildMetadataArgs {
    description: string
    image?: MediaLike | undefined
    path: string
    seo?: null | SeoGroup | undefined
    title: string
}

interface SeoGroup {
    description?: null | string | undefined
    image?: MediaLike | undefined
    title?: null | string | undefined
}

export function absoluteUrl(url: string) {
    return new URL(url, SITE_URL).href
}

export function buildMetadata({
    description,
    image,
    path,
    seo,
    title,
}: BuildMetadataArgs): Metadata {
    const metaTitle = seo?.title || title
    const metaDescription = seo?.description || description
    const ogImage = mediaUrl(seo?.image) || mediaUrl(image)

    return {
        alternates: { canonical: path },
        description: metaDescription,
        openGraph: {
            description: metaDescription,
            ...(ogImage ? { images: [{ url: ogImage }] } : {}),
            title: metaTitle,
            url: path,
        },
        title: metaTitle,
        twitter: {
            card: 'summary_large_image',
            description: metaDescription,
            ...(ogImage ? { images: [ogImage] } : {}),
            title: metaTitle,
        },
    }
}
