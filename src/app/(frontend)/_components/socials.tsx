import type { IconDefinition } from '@fortawesome/fontawesome-svg-core'
import type { SiteSetting } from '@payload-types'

import { config } from '@fortawesome/fontawesome-svg-core'
import {
    faFacebook,
    faInstagram,
    faLinkedin,
    faPinterest,
    faXTwitter,
    faYoutube,
} from '@fortawesome/free-brands-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'

config.autoAddCss = false

interface SocialsProps {
    socials: SiteSetting['socials']
}

const brandIcons: Record<string, IconDefinition> = {
    facebook: faFacebook,
    instagram: faInstagram,
    linkedin: faLinkedin,
    pinterest: faPinterest,
    x: faXTwitter,
    youtube: faYoutube,
}

export function Socials({ socials }: SocialsProps) {
    if (!socials?.length) return null

    return (
        <div className="flex flex-wrap gap-2">
            {socials.map(social => {
                const icon = brandIcons[social.platform]

                return (
                    <a
                        aria-label={social.platform}
                        className="hover:border-brand/60 hover:text-brand-bright text-muted border-line grid size-9 place-items-center rounded-full border transition-colors"
                        href={social.url}
                        key={social.id}
                        rel="noreferrer"
                        target="_blank">
                        {icon ? (
                            <FontAwesomeIcon className="size-4" icon={icon} />
                        ) : null}
                    </a>
                )
            })}
        </div>
    )
}
