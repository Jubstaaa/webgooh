import slugifyText from '@sindresorhus/slugify'

export function slugify(value: string) {
    return slugifyText(value, {
        customReplacements: [['&', ' ']],
        locale: 'tr',
    })
}

const dateFormat = new Intl.DateTimeFormat('tr-TR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
})

export function formatDate(value: Date | string) {
    return dateFormat.format(new Date(value))
}
