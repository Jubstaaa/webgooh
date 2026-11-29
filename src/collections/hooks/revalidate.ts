import type { Category, Post, Project, Service } from '@payload-types'
import type {
    CollectionAfterChangeHook,
    CollectionAfterDeleteHook,
    GlobalAfterChangeHook,
    TypeWithID,
} from 'payload'

import { cacheTags } from '@/lib/cache-tags'
import {
    mergeTargets,
    noTargets,
    revalidateTargets,
    type RevalidationTargets,
    safeRevalidateTag,
} from '@/lib/revalidate'

interface RevalidationRules<T> {
    changeTargets?: (
        doc: Partial<T>,
        previousDoc?: Partial<T>
    ) => RevalidationTargets
    deleteTargets?: (doc: Partial<T>) => RevalidationTargets
    targets: (doc: Partial<T>) => RevalidationTargets
}

export function categoryChangeTargets(
    doc: Partial<Category>,
    previousDoc?: Partial<Category>
): RevalidationTargets {
    return mergeTargets(
        categoryTargets(doc),
        previousDoc ? categoryTargets(previousDoc) : noTargets
    )
}

export function categoryTargets(doc: Partial<Category>): RevalidationTargets {
    return {
        paths: [],
        tags: [
            cacheTags.categories,
            cacheTags.posts,
            ...(doc.slug ? [cacheTags.category(doc.slug)] : []),
        ],
    }
}

export function postChangeTargets(
    doc: Partial<Post>,
    previousDoc?: Partial<Post>
): RevalidationTargets {
    const isPublished = doc._status === 'published'
    const wasPublished = previousDoc?._status === 'published'
    if (!isPublished && !wasPublished) return noTargets

    return mergeTargets(
        { ...postTargets(doc), ...(isPublished ? {} : { expireNow: true }) },
        previousDoc ? postTargets(previousDoc) : noTargets
    )
}

export function postTargets(doc: Partial<Post>): RevalidationTargets {
    const category =
        doc.category && typeof doc.category === 'object'
            ? doc.category.slug
            : undefined

    return {
        paths: doc.slug ? [`/blog/${doc.slug}`] : [],
        tags: [
            cacheTags.posts,
            ...(doc.slug ? [cacheTags.post(doc.slug)] : []),
            ...(category ? [cacheTags.category(category)] : []),
        ],
    }
}

export function revalidateGlobal(tag: string): GlobalAfterChangeHook {
    return ({ doc }) => {
        const saved: unknown = doc
        safeRevalidateTag(tag)

        return saved
    }
}

function createRevalidationHooks<
    T extends TypeWithID & { slug?: null | string },
>({ changeTargets, deleteTargets, targets }: RevalidationRules<T>) {
    const resolveChange =
        changeTargets ??
        ((doc: Partial<T>, previousDoc?: Partial<T>) =>
            previousDoc?.slug && previousDoc.slug !== doc.slug
                ? mergeTargets(targets(doc), targets(previousDoc))
                : targets(doc))

    const afterChange: CollectionAfterChangeHook<T> = ({
        doc,
        previousDoc,
    }) => {
        revalidateTargets(resolveChange(doc, previousDoc))

        return doc
    }

    const afterDelete: CollectionAfterDeleteHook<T> = ({ doc }) => {
        revalidateTargets((deleteTargets ?? targets)(doc))

        return doc
    }

    return { afterChange, afterDelete }
}

export const categoryHooks = createRevalidationHooks<Category>({
    changeTargets: categoryChangeTargets,
    targets: categoryTargets,
})

export const postHooks = createRevalidationHooks<Post>({
    changeTargets: postChangeTargets,
    deleteTargets: doc => ({ ...postTargets(doc), expireNow: true }),
    targets: postTargets,
})

export const projectHooks = createRevalidationHooks<Project>({
    targets: doc => ({
        paths: [
            '/referanslar',
            ...(doc.slug ? [`/referanslar/${doc.slug}`] : []),
        ],
        tags: [
            cacheTags.projects,
            ...(doc.slug ? [cacheTags.project(doc.slug)] : []),
        ],
    }),
})

export const serviceHooks = createRevalidationHooks<Service>({
    targets: doc => ({
        paths: ['/', ...(doc.slug ? [`/hizmetlerimiz/${doc.slug}`] : [])],
        tags: [
            cacheTags.services,
            ...(doc.slug ? [cacheTags.service(doc.slug)] : []),
        ],
    }),
})
