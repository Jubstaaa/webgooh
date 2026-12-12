import type { CollectionConfig } from 'payload'

import { admin, anyone } from '@/access'

export const Media: CollectionConfig = {
    access: {
        create: admin,
        delete: admin,

        read: anyone,
        update: admin,
    },
    fields: [
        {
            admin: {
                description: 'Erişilebilirlik ve SEO için görsel açıklaması.',
            },
            label: 'Alternatif Metin',
            name: 'alt',
            required: true,
            type: 'text',
        },
        {
            label: 'Açıklama (Caption)',
            name: 'caption',
            type: 'text',
        },
    ],
    labels: {
        plural: 'Medya',
        singular: 'Medya',
    },
    slug: 'media',
    upload: {
        focalPoint: true,
        formatOptions: { format: 'webp', options: { quality: 78 } },

        mimeTypes: ['image/avif', 'image/jpeg', 'image/png', 'image/webp'],
        resizeOptions: {
            fit: 'inside',
            height: 2000,
            width: 2000,
            withoutEnlargement: true,
        },
    },
}
