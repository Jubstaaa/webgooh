import Image from 'next/image'

export function Icon() {
    return (
        <Image
            alt="Webgooh"
            height={24}
            src="/webgooh-mark.png"
            style={{ objectFit: 'contain' }}
            width={24}
        />
    )
}
