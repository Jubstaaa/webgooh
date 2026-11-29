import type { Category, Post, Project, Service } from '@payload-types'

import { beforeEach, describe, expect, mock, test } from 'bun:test'

const revalidated: string[] = []
const profiles: unknown[] = []

void mock.module('next/cache', () => ({
    revalidatePath: (path: string) => revalidated.push(path),
    revalidateTag: (tag: string, profile: unknown) => {
        revalidated.push(tag)
        profiles.push(profile)
    },
    unstable_cache: <T>(fn: T) => fn,
}))

const {
    categoryChangeTargets,
    categoryHooks,
    categoryTargets,
    postChangeTargets,
    postHooks,
    postTargets,
    projectHooks,
    revalidateGlobal,
    serviceHooks,
} = await import('./revalidate')

beforeEach(() => {
    revalidated.length = 0
    profiles.length = 0
})

describe('categoryTargets', () => {
    test('refreshes the category list, every post and the category page', () => {
        expect(categoryTargets({ slug: 'haber' })).toEqual({
            paths: [],
            tags: ['categories', 'posts', 'category:haber'],
        })
    })
})

describe('categoryChangeTargets', () => {
    test('also refreshes the old slug when a category is renamed', () => {
        const previous: Partial<Category> = { slug: 'haber' }

        expect(
            categoryChangeTargets({ slug: 'haberler' }, previous).tags
        ).toEqual([
            'categories',
            'posts',
            'category:haberler',
            'category:haber',
        ])
    })

    test('refreshes posts when only the colour changes', () => {
        const doc: Partial<Category> = { color: '#fff', slug: 'haber' }

        expect(categoryChangeTargets(doc, { slug: 'haber' }).tags).toEqual([
            'categories',
            'posts',
            'category:haber',
        ])
    })
})

const news = { slug: 'haber' } as Category
const guides = { slug: 'rehber' } as Category

function post(overrides: Partial<Post> = {}): Partial<Post> {
    return { _status: 'published', category: news, slug: 'ilk', ...overrides }
}

describe('postTargets', () => {
    test('covers the lists, the post page and its category', () => {
        expect(postTargets(post())).toEqual({
            paths: ['/blog/ilk'],
            tags: ['posts', 'post:ilk', 'category:haber'],
        })
    })

    test('skips the category tag when the relation is not populated', () => {
        expect(postTargets(post({ category: 3 })).tags).not.toContain(
            'category:haber'
        )
    })
})

describe('postChangeTargets', () => {
    test('revalidates a published save', () => {
        expect(postChangeTargets(post(), post()).paths).toEqual(['/blog/ilk'])
    })

    test('ignores saving a draft that was never published', () => {
        const draft = post({ _status: 'draft' })

        expect(postChangeTargets(draft, draft)).toEqual({ paths: [], tags: [] })
    })

    test('revalidates unpublishing so the post drops off every page', () => {
        const targets = postChangeTargets(post({ _status: 'draft' }), post())

        expect(targets.paths).toEqual(['/blog/ilk'])
        expect(targets.tags).toContain('post:ilk')
        expect(targets.tags).toContain('posts')
    })

    test('a published save serves stale pages while they rebuild', () => {
        expect(postChangeTargets(post(), post()).expireNow).toBeFalsy()
    })

    test('unpublishing expires the pages at once so the next request 404s', () => {
        expect(
            postChangeTargets(post({ _status: 'draft' }), post()).expireNow
        ).toBe(true)
    })

    test('revalidates both slugs when a published post is renamed', () => {
        const targets = postChangeTargets(post({ slug: 'yeni' }), post())

        expect(targets.paths).toEqual(['/blog/yeni', '/blog/ilk'])
        expect(targets.tags).toContain('post:ilk')
        expect(targets.tags).toContain('post:yeni')
    })

    test('revalidates the old category when a post moves', () => {
        const targets = postChangeTargets(post({ category: guides }), post())

        expect(targets.tags).toContain('category:rehber')
        expect(targets.tags).toContain('category:haber')
    })
})

describe('post hooks', () => {
    test('afterChange revalidates and hands the doc back', () => {
        const doc = post()
        const args = { doc, previousDoc: post({ _status: 'draft' }) }

        expect(
            postHooks.afterChange(
                args as unknown as Parameters<typeof postHooks.afterChange>[0]
            )
        ).toBe(doc)
        expect(revalidated).toContain('/blog/ilk')
        expect(profiles).toEqual(profiles.map(() => 'max'))
    })

    test('afterDelete takes the deleted post off its pages', () => {
        const doc = post()

        expect(
            postHooks.afterDelete({ doc } as unknown as Parameters<
                typeof postHooks.afterDelete
            >[0])
        ).toBe(doc)
        expect(revalidated).toContain('post:ilk')
        expect(profiles).toEqual(profiles.map(() => ({ expire: 0 })))
        expect(profiles.length).toBeGreaterThan(0)
    })
})

type ProjectChangeArgs = Parameters<typeof projectHooks.afterChange>[0]
type ProjectDeleteArgs = Parameters<typeof projectHooks.afterDelete>[0]

function changeProject(doc: Partial<Project>, previousDoc: Partial<Project>) {
    projectHooks.afterChange({
        doc,
        previousDoc,
    } as unknown as ProjectChangeArgs)
}

describe('project revalidation', () => {
    test('a save refreshes the list and the detail page', () => {
        changeProject({ slug: 'a' }, { slug: 'a' })

        expect(revalidated).toEqual([
            'projects',
            'project:a',
            '/referanslar',
            '/referanslar/a',
        ])
    })

    test('a slug change also refreshes the old detail page', () => {
        changeProject({ slug: 'b' }, { slug: 'a' })

        expect(revalidated).toContain('project:a')
        expect(revalidated).toContain('/referanslar/a')
        expect(revalidated).toContain('/referanslar/b')
    })

    test('a delete refreshes the detail page it removes', () => {
        projectHooks.afterDelete({
            doc: { slug: 'a' },
        } as unknown as ProjectDeleteArgs)

        expect(revalidated).toContain('/referanslar/a')
    })
})

type ServiceChangeArgs = Parameters<typeof serviceHooks.afterChange>[0]
type ServiceDeleteArgs = Parameters<typeof serviceHooks.afterDelete>[0]

function changeService(doc: Partial<Service>, previousDoc: Partial<Service>) {
    serviceHooks.afterChange({
        doc,
        previousDoc,
    } as unknown as ServiceChangeArgs)
}

describe('service revalidation', () => {
    test('a save refreshes the list and the detail page', () => {
        changeService({ slug: 'a' }, { slug: 'a' })

        expect(revalidated).toEqual([
            'services',
            'service:a',
            '/',
            '/hizmetlerimiz/a',
        ])
    })

    test('a slug change also refreshes the old detail page', () => {
        changeService({ slug: 'b' }, { slug: 'a' })

        expect(revalidated).toContain('service:a')
        expect(revalidated).toContain('/hizmetlerimiz/a')
        expect(revalidated).toContain('/hizmetlerimiz/b')
    })

    test('a delete refreshes the detail page it removes', () => {
        serviceHooks.afterDelete({
            doc: { slug: 'a' },
        } as unknown as ServiceDeleteArgs)

        expect(revalidated).toContain('/hizmetlerimiz/a')
    })
})

type HookArgs = Parameters<ReturnType<typeof revalidateGlobal>>[0]

describe('revalidateGlobal', () => {
    test('refreshes the tag and hands the saved doc back', () => {
        const doc = { id: 1 }

        const result: unknown = revalidateGlobal('settings')({
            doc,
        } as HookArgs)

        expect(result).toBe(doc)
        expect(revalidated).toEqual(['settings'])
    })
})

describe('category hooks', () => {
    test('afterChange refreshes the old and new slug and hands the doc back', () => {
        const doc = { slug: 'haberler' }

        expect(
            categoryHooks.afterChange({
                doc,
                previousDoc: { slug: 'haber' },
            } as unknown as Parameters<typeof categoryHooks.afterChange>[0])
        ).toBe(doc)
        expect(revalidated).toContain('category:haber')
        expect(revalidated).toContain('category:haberler')
    })

    test('afterDelete refreshes the category list and its posts', () => {
        categoryHooks.afterDelete({
            doc: { slug: 'haber' },
        } as unknown as Parameters<typeof categoryHooks.afterDelete>[0])

        expect(revalidated).toEqual(['categories', 'posts', 'category:haber'])
    })
})
