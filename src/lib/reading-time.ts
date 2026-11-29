import type { Post } from '@payload-types'

import { convertLexicalToPlaintext } from '@payloadcms/richtext-lexical/plaintext'

const WORDS_PER_MINUTE = 150

const wordSegmenter = new Intl.Segmenter('tr', { granularity: 'word' })

export function readingMinutes(content: null | Post['content'] | undefined) {
    if (!content?.root) return 0

    const words = countWords(convertLexicalToPlaintext({ data: content }))

    return Math.max(1, Math.round(words / WORDS_PER_MINUTE))
}

function countWords(text: string) {
    let count = 0
    for (const { isWordLike } of wordSegmenter.segment(text)) {
        if (isWordLike) count += 1
    }
    return count
}
