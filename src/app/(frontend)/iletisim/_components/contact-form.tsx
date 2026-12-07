'use client'

import { Turnstile, type TurnstileInstance } from '@marsidev/react-turnstile'
import { CheckCircle2, Send } from 'lucide-react'
import { useActionState, useEffect, useRef } from 'react'
import { useFormStatus } from 'react-dom'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select'
import { Textarea } from '@/components/ui/textarea'

import type { ContactState } from '../_actions/submit-contact'

import { FormField } from './form-field'

interface ContactFormProps {
    action: (prev: ContactState, formData: FormData) => Promise<ContactState>
    services: string[]
}

const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? ''

const TEXT_FIELDS = [
    {
        autoComplete: 'name',
        label: 'Ad Soyad *',
        maxLength: 100,
        name: 'name',
        placeholder: 'Adınız',
        required: true,
    },
    {
        autoComplete: 'email',
        label: 'E-posta *',
        maxLength: 254,
        name: 'email',
        placeholder: 'ornek@email.com',
        required: true,
        type: 'email',
    },
    {
        autoComplete: 'tel',
        label: 'Telefon',
        maxLength: 30,
        name: 'phone',
        placeholder: '+90 5xx xxx xx xx',
        type: 'tel',
    },
    {
        autoComplete: 'organization',
        label: 'Şirket',
        maxLength: 150,
        name: 'company',
        placeholder: 'Şirketiniz',
    },
] as const

const initialState: ContactState = { status: 'idle' }

export function ContactForm({ action, services }: ContactFormProps) {
    const [state, formAction] = useActionState(action, initialState)

    const turnstileRef = useRef<TurnstileInstance>(null)

    useEffect(() => {
        if (state.status === 'error') turnstileRef.current?.reset()
    }, [state])

    if (state.status === 'success') {
        return (
            <div
                className="card-surface flex flex-col items-center gap-4 rounded-2xl p-10 text-center"
                role="status">
                <CheckCircle2 className="size-12 text-emerald-400" />
                <h3 className="text-paper text-xl font-semibold">
                    Teşekkürler!
                </h3>
                <p className="text-muted max-w-sm text-sm">{state.message}</p>
            </div>
        )
    }

    const errors = state.errors ?? {}

    return (
        <form action={formAction} className="flex flex-col gap-4" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
                {TEXT_FIELDS.map(({ label, name, ...attributes }) => (
                    <FormField
                        error={errors[name]}
                        id={name}
                        key={name}
                        label={label}>
                        {control => (
                            <Input
                                {...control}
                                {...attributes}
                                defaultValue={state.values?.[name] ?? ''}
                                name={name}
                            />
                        )}
                    </FormField>
                ))}
            </div>

            <FormField
                error={errors.service}
                id="service"
                label="İlgilendiğiniz hizmet">
                {control => (
                    <NativeSelect
                        {...control}
                        defaultValue={state.values?.service ?? ''}
                        key={state.attempt}
                        name="service">
                        <NativeSelectOption value="">
                            Seçiniz
                        </NativeSelectOption>
                        {services.map(service => (
                            <NativeSelectOption key={service} value={service}>
                                {service}
                            </NativeSelectOption>
                        ))}
                    </NativeSelect>
                )}
            </FormField>

            <FormField error={errors.message} id="message" label="Mesajınız *">
                {control => (
                    <Textarea
                        {...control}
                        defaultValue={state.values?.message ?? ''}
                        maxLength={5000}
                        name="message"
                        placeholder="Projenizden kısaca bahsedin…"
                        required
                    />
                )}
            </FormField>

            <div aria-hidden className="hidden">
                <label htmlFor="company_website">Web siteniz</label>
                <input
                    autoComplete="off"
                    id="company_website"
                    name="company_website"
                    tabIndex={-1}
                />
            </div>

            <Turnstile
                options={{ theme: 'dark' }}
                ref={turnstileRef}
                siteKey={TURNSTILE_SITE_KEY}
            />

            <div aria-live="assertive" role="alert">
                {state.status === 'error' ? (
                    <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                        {state.message ??
                            'Lütfen işaretli alanları düzeltip tekrar deneyin.'}
                    </p>
                ) : null}
            </div>

            <SubmitButton />
        </form>
    )
}

function SubmitButton() {
    const { pending } = useFormStatus()

    return (
        <Button
            className="w-full sm:w-auto"
            disabled={pending}
            size="lg"
            type="submit">
            {pending ? 'Gönderiliyor…' : 'Talebi gönder'}
            <Send className="size-4" />
        </Button>
    )
}
