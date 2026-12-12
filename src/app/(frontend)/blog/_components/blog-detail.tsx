import type { Post } from '@payload-types'

import { ArrowLeft } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'

import { CategoryBadge } from '@/components/category-badge'
import { JsonLd } from '@/components/json-ld'
import { PostCard } from '@/components/post-card'
import { PostMeta } from '@/components/post-meta'
import { RichText } from '@/components/rich-text'
import { SectionHeading } from '@/components/section-heading'
import { mediaAlt, mediaUrl } from '@/lib/media'
import { readingMinutes } from '@/lib/reading-time'
import { absoluteUrl } from '@/lib/seo'
import { SITE_URL } from '@/lib/site.mjs'

interface BlogDetailProps {
    post: Post
    related: Post[]
}

const AUTHOR = 'Webgooh'

export function BlogDetail({ post, related }: BlogDetailProps) {
    const cat = typeof post.category === 'object' ? post.category : null
    const cover = mediaUrl(post.coverImage)
    const minutes = readingMinutes(post.content)

    return (
        <article className="flex flex-col gap-16 pb-8">
            <JsonLd
                data={{
                    '@context': 'https://schema.org',
                    '@type': 'BlogPosting',
                    'author': {
                        '@type': 'Organization',
                        'name': AUTHOR,
                    },
                    'datePublished': post.publishedAt,
                    'description': post.excerpt,
                    'headline': post.title,
                    'image': cover ? absoluteUrl(cover) : undefined,
                    'mainEntityOfPage': `${SITE_URL}/blog/${post.slug}`,
                    'publisher': { '@type': 'Organization', 'name': 'Webgooh' },
                }}
            />

            <header className="border-line relative overflow-hidden border-b pt-14 pb-12">
                <div
                    aria-hidden
                    className="grid-backdrop absolute inset-0 -z-10"
                />
                <div className="container-x flex flex-col gap-6">
                    <Link
                        className="text-muted hover:text-paper inline-flex w-fit items-center gap-1 font-mono text-xs transition-colors"
                        href="/blog">
                        <ArrowLeft className="size-3.5" /> Blog’a dön
                    </Link>
                    <div className="flex flex-wrap items-center gap-3">
                        {cat ? (
                            <CategoryBadge color={cat.color}>
                                {cat.title}
                            </CategoryBadge>
                        ) : null}
                        <PostMeta
                            minutes={minutes}
                            publishedAt={post.publishedAt}
                            readingLabel="dk okuma"
                        />
                    </div>
                    <h1 className="text-3xl leading-tight font-semibold tracking-tight sm:text-4xl lg:text-5xl">
                        {post.title}
                    </h1>
                </div>
            </header>

            <div className="container-x">
                {cover ? (
                    <div className="relative mx-auto aspect-[16/9] overflow-hidden rounded-2xl">
                        <Image
                            alt={mediaAlt(post.coverImage, post.title)}
                            className="object-cover"
                            fetchPriority="high"
                            fill
                            loading="eager"
                            sizes="(max-width: 1024px) 100vw, 896px"
                            src={cover}
                        />
                    </div>
                ) : null}
            </div>

            <div className="container-x mx-auto">
                <RichText data={post.content} />
            </div>

            {related.length ? (
                <section className="container-x flex flex-col gap-10">
                    <SectionHeading eyebrow="devamı" title="İlgili yazılar" />
                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {related.map(item => (
                            <PostCard key={item.id} post={item} />
                        ))}
                    </div>
                </section>
            ) : null}
        </article>
    )
}
