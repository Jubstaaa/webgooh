import { GlobalRegistrator } from '@happy-dom/global-registrator'
import { afterEach, beforeEach, describe, expect, mock, test } from 'bun:test'
import { act } from 'react'
import { createRoot, type Root } from 'react-dom/client'
import { renderToStaticMarkup } from 'react-dom/server'

void mock.module('next/navigation', () => ({ usePathname: () => '/' }))

const { Header } = await import('./header')

describe('Header', () => {
    test('the menu toggle announces the closed menu', () => {
        const html = renderToStaticMarkup(<Header />)

        expect(html).toMatch(
            /<button[^>]*aria-expanded="false"[^>]*aria-label="Menüyü aç\/kapat"/
        )
    })

    test('the closed mobile menu is hidden and holds no links', () => {
        const html = renderToStaticMarkup(<Header />)

        expect(html).toMatch(
            /<div[^>]*hidden=""[^>]*data-slot="collapsible-content"[^>]*><\/div>/
        )
    })

    describe('in the browser', () => {
        let root: Root

        beforeEach(() => {
            GlobalRegistrator.register({ url: 'http://localhost/' })
            Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
        })

        afterEach(async () => {
            act(() => root.unmount())
            await GlobalRegistrator.unregister()
        })

        test('the toggle opens the menu with its links', () => {
            root = createRoot(
                document.body.appendChild(document.createElement('div'))
            )
            act(() => root.render(<Header />))
            const toggle = document.querySelector(
                '[data-slot="collapsible-trigger"]'
            )

            act(() => {
                toggle?.dispatchEvent(
                    new MouseEvent('click', { bubbles: true })
                )
            })

            expect(toggle?.getAttribute('aria-expanded')).toBe('true')
            expect(
                document
                    .getElementById(toggle?.getAttribute('aria-controls') ?? '')
                    ?.querySelector('a')
            ).not.toBeNull()
        })

        test('following a menu link closes the menu', () => {
            root = createRoot(
                document.body.appendChild(document.createElement('div'))
            )
            act(() => root.render(<Header />))
            const toggle = document.querySelector(
                '[data-slot="collapsible-trigger"]'
            )
            act(() => {
                toggle?.dispatchEvent(
                    new MouseEvent('click', { bubbles: true })
                )
            })

            act(() => {
                document
                    .querySelector('[data-slot="collapsible-content"] a')
                    ?.dispatchEvent(
                        new MouseEvent('click', {
                            bubbles: true,
                            cancelable: true,
                        })
                    )
            })

            expect(toggle?.getAttribute('aria-expanded')).toBe('false')
        })

        test('the header gains its backdrop once the page scrolls', () => {
            root = createRoot(
                document.body.appendChild(document.createElement('div'))
            )
            act(() => root.render(<Header />))

            act(() => {
                Object.defineProperty(window, 'scrollY', { value: 40 })
                window.dispatchEvent(new Event('scroll'))
            })

            expect(document.querySelector('header')?.className).toContain(
                'backdrop-blur-xl'
            )
        })
    })
})
