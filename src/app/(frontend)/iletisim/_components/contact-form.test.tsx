import { describe, expect, test } from 'bun:test'
import { renderToStaticMarkup } from 'react-dom/server'

import { ContactForm } from './contact-form'

describe('ContactForm', () => {
    const html = renderToStaticMarkup(
        <ContactForm
            action={() => Promise.resolve({ status: 'idle' })}
            services={['Web']}
        />
    )

    test.each([
        ['name', 'autocomplete="name"', 'maxLength="100"'],
        ['email', 'autocomplete="email"', 'maxLength="254"'],
        ['phone', 'autocomplete="tel"', 'maxLength="30"'],
        ['company', 'autocomplete="organization"', 'maxLength="150"'],
    ])('renders the %s field with its attributes', (name, complete, max) => {
        const input = new RegExp(`<input[^>]*name="${name}"[^>]*>`).exec(html)

        const markup = input?.[0].toLowerCase()

        expect(markup).toContain(complete)
        expect(markup).toContain(max.toLowerCase())
    })

    test('keeps the honeypot, service select and message field', () => {
        expect(html).toContain('name="company_website"')
        expect(html).toContain('<option value="Web">Web</option>')
        expect(html).toContain('name="message"')
    })
})
