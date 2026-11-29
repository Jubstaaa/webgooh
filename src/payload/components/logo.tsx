import Image from 'next/image'

export function Logo() {
    return (
        <Image
            alt="Webgooh"
            height={310}
            src="/webgooh-logo.webp"
            style={{ height: 'auto', maxWidth: '220px', width: '100%' }}
            width={2164}
        />
    )
}
