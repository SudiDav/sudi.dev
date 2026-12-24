'use client'

import { useState, useTransition, type FormEvent } from 'react'
import { Check, Mail } from 'lucide-react'
import { subscribe } from '@/app/admin/actions'
import type { SiteLocale } from '@/lib/locale'
import './newsletter-form.css'

const LABELS = {
  en: {
    title: 'Get the next article',
    note: 'Get notified when I publish new articles. No spam, unsubscribe anytime.',
    email: 'Email address',
    example: 'your@email.com',
    send: 'Subscribe',
    sending: 'Subscribing…',
    done: 'You’re on the list.',
  },
  fr: {
    title: 'Recevez le prochain article',
    note: 'Recevez un message à la publication de nouveaux articles. Pas de spam ; désabonnez-vous à tout moment.',
    email: 'Adresse e-mail',
    example: 'vous@exemple.com',
    send: 'S’inscrire',
    sending: 'Inscription…',
    done: 'Votre inscription est confirmée.',
  },
}

const FRENCH_WARNING = 'Votre inscription est enregistrée, mais la notification à l’auteur n’a pas pu être envoyée.'

function errorText(error: string, locale: SiteLocale): string {
  if (locale === 'en') return error
  if (error.includes('valid email')) return 'Veuillez saisir une adresse e-mail valide.'
  if (error.includes('Too many signup attempts')) return 'Trop de tentatives d’inscription. Veuillez réessayer plus tard.'
  return 'Nous n’avons pas pu enregistrer votre inscription. Veuillez réessayer.'
}

function SignupDone({ locale, warning }: { locale: SiteLocale; warning?: string }) {
  return (
    <div role="status" className="newsletter-done">
      <p><Check size={17} aria-hidden="true" /> {LABELS[locale].done}</p>
      {warning && <p>{locale === 'fr' ? FRENCH_WARNING : warning}</p>}
    </div>
  )
}

function SignupFields({ locale }: { locale: SiteLocale }) {
  const labels = LABELS[locale]
  const [result, setResult] = useState<Awaited<ReturnType<typeof subscribe>>>()
  const [pending, startTransition] = useTransition()

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const email = String(new FormData(event.currentTarget).get('email') ?? '')
    startTransition(async () => setResult(await subscribe(email)))
  }

  if (result?.ok) return <SignupDone locale={locale} warning={result.warning} />
  return (
    <form className="newsletter-fields" onSubmit={submit}>
      <input type="email" name="email" required autoComplete="email" aria-label={labels.email} placeholder={labels.example} />
      <button type="submit" disabled={pending}>{pending ? labels.sending : labels.send}</button>
      {result && !result.ok && <p role="alert">{errorText(result.error, locale)}</p>}
    </form>
  )
}

export function NewsletterForm({ locale = 'en', band = false }: { locale?: SiteLocale; band?: boolean }) {
  const { title, note } = LABELS[locale]
  if (band) {
    return (
      <section className="ink-band newsletter-band" aria-labelledby="newsletter-title">
        <div className="sky-shell sky-call">
          <div>
            <h2 id="newsletter-title">{title}</h2>
            <p>{note}</p>
          </div>
          <SignupFields locale={locale} />
        </div>
      </section>
    )
  }
  return (
    <div className="newsletter-card">
      <Mail size={20} aria-hidden="true" />
      <h2>{title}</h2>
      <p>{note}</p>
      <SignupFields locale={locale} />
    </div>
  )
}
