'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowRight, CalendarDays, Check, Clock3, Send, X } from 'lucide-react'
import { callStart, formatCallTime, type CallRequest } from '@/lib/call-request'
import type { SiteLocale } from '@/lib/locale'
import { CallCalendar } from './call-calendar'
import './call-request.css'

type Props = { locale: SiteLocale; className: string; contact: string }
type Step = 'time' | 'details' | 'sent'

export function CallRequestButton({ locale, className, contact }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [today, setToday] = useState<Date>()
  const french = locale === 'fr'

  return (
    <>
      <button
        id="contact"
        type="button"
        className={className}
        aria-haspopup="dialog"
        onClick={() => {
          setToday(new Date())
          dialog.current?.showModal()
        }}
      >
        <CalendarDays size={17} aria-hidden="true" />
        {french ? 'Demander un appel gratuit de 30 minutes' : 'Request a free 30-minute call'}
      </button>
      <noscript>{french ? 'Écrivez-moi à' : 'Contact me at'} {contact}</noscript>
      <dialog
        ref={dialog}
        className="call-request"
        aria-labelledby="call-title"
        onClose={() => setToday(undefined)}
        onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close() }}
      >
        {today && <RequestForm today={today} locale={locale} contact={contact} close={() => dialog.current?.close()} />}
      </dialog>
    </>
  )
}

type RequestFormProps = Pick<Props, 'locale' | 'contact'> & { today: Date; close: () => void }

function RequestForm({ today, locale, contact, close }: RequestFormProps) {
  const [step, setStep] = useState<Step>('time')
  const [available, setAvailable] = useState<boolean>()
  const [start, setStart] = useState<Date>()
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)
  const issuedAt = useRef<string | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const french = locale === 'fr'
  const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone
  const timeError = french ? 'Choisissez une date et une heure à venir.' : 'Choose a valid time in the future.'
  const titles = {
    time: french ? 'Proposer un créneau' : 'Suggest a time',
    details: french ? 'Vos coordonnées' : 'Your details',
    sent: french ? 'Demande envoyée' : 'Request sent',
  }

  useEffect(() => { heading.current?.focus() }, [step])

  useEffect(() => {
    const controller = new AbortController()
    fetch('/api/call-requests', { cache: 'no-store', signal: controller.signal })
      .then(async response => {
        if (response.ok) return (await response.json()).available === true
        return false
      })
      .then(setAvailable)
      .catch(() => { if (!controller.signal.aborted) setAvailable(false) })
    return () => controller.abort()
  }, [])

  function changeStep(next: Step) {
    setError('')
    setStep(next)
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!available || pending || step === 'sent') return
    const data = new FormData(event.currentTarget)
    const now = new Date()
    if (step === 'time') {
      const selected = callStart(String(data.get('date')), String(data.get('time')), now)
      if (!selected) return setError(timeError)
      setStart(selected)
      changeStep('details')
      return
    }
    if (!start || start <= now) {
      setStep('time')
      setError(timeError)
      return
    }
    // A lost response must not change the calendar timestamp on retry.
    issuedAt.current ??= now.toISOString()
    const request: CallRequest = {
      issuedAt: issuedAt.current,
      email: String(data.get('email')).trim(),
      note: String(data.get('note')).trim(),
      startsAt: start.toISOString(),
      timeZone,
      locale,
    }
    setPending(true)
    setError('')
    try {
      const response = await fetch('/api/call-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request),
      })
      if (response.status === 429) {
        setError(french ? 'Veuillez patienter avant de réessayer.' : 'Please wait before sending another request.')
      } else if (response.status === 400) {
        setError(french ? 'Vérifiez votre e-mail et le créneau choisi.' : 'Check your email address and the time you selected.')
      } else if (response.ok && (await response.json()).ok === true) {
        changeStep('sent')
      } else {
        throw new Error('Request failed')
      }
    } catch {
      setError(french ? 'Envoi impossible. Veuillez réessayer.' : 'Couldn’t send your request. Please try again.')
    } finally {
      setPending(false)
    }
  }

  return (
    <form className="flex flex-col gap-4 p-4 sm:p-6" onSubmit={submit} onChange={() => setError('')}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="mb-1 flex items-center gap-1.5 text-xs font-medium text-text-secondary">
            <Clock3 size={14} aria-hidden="true" />
            {french ? 'Appel gratuit · 30 min' : 'Free call · 30 min'}
          </p>
          <h2 id="call-title" ref={heading} tabIndex={-1} className="font-display text-2xl font-bold tracking-tight outline-none">
            {titles[step]}
          </h2>
        </div>
        <button type="button" className="call-icon" aria-label={french ? 'Fermer' : 'Close'} onClick={close}>
          <X size={18} />
        </button>
      </div>

      <fieldset hidden={step !== 'time'} disabled={step !== 'time'} className="min-w-0">
        <CallCalendar today={today} locale={locale} />
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
          <label htmlFor="call-time" className="min-w-0 text-sm font-medium">
            {french ? 'Heure locale' : 'Your local time'}
            <span className="block text-xs font-normal text-text-secondary">{timeZone.replaceAll('_', ' ')}</span>
          </label>
          <input id="call-time" type="time" name="time" required className="call-input max-w-full" />
        </div>
      </fieldset>

      {start && step !== 'time' && (
        <div className="flex items-center justify-between gap-2 border-y border-border py-3 text-sm">
          <p className="font-medium">
            {formatCallTime(start, locale, timeZone)}
            <span className="block text-xs font-normal text-text-secondary">{timeZone.replaceAll('_', ' ')}</span>
          </p>
          {step === 'details' && (
            <button type="button" className="call-edit" disabled={pending} onClick={() => changeStep('time')}>
              {french ? 'Modifier' : 'Change'}
            </button>
          )}
        </div>
      )}
      <fieldset hidden={step !== 'details'} disabled={step !== 'details' || pending} className="min-w-0 space-y-4">
        <label className="block text-sm font-medium">
          {french ? 'Votre adresse e-mail' : 'Your email address'}
          <input className="call-input mt-1.5 w-full" name="email" type="email" autoComplete="email" maxLength={254} required />
        </label>
        <label className="block text-sm font-medium">
          {french ? 'Sujet de l’appel' : 'What would you like to discuss?'}
          <span className="font-normal text-text-secondary"> {french ? '(facultatif)' : '(optional)'}</span>
          <textarea name="note" rows={3} maxLength={500} className="call-input mt-1.5 block w-full resize-y" />
        </label>
      </fieldset>
      {step !== 'time' && (
        <p role="status" className="text-sm leading-relaxed text-text-secondary">
          {french
            ? 'Je recevrai une invitation par e-mail. L’appel sera confirmé si j’accepte le créneau.'
            : 'I’ll receive a calendar invitation by email. The call is confirmed only if I accept.'}
        </p>
      )}
      {error && <p role="alert" className="text-sm font-medium">{error}</p>}
      {available === false ? (
        <p role="status" className="text-sm leading-relaxed">
          {french
            ? 'L’envoi des demandes est indisponible. Vous pouvez m’écrire à '
            : 'Call requests are unavailable here. You can reach me at '}
          <strong className="select-all">{contact}</strong>
        </p>
      ) : step === 'sent' ? (
        <button type="button" className="call-primary" onClick={close}>
          <Check size={16} aria-hidden="true" />
          {french ? 'Terminé' : 'Done'}
        </button>
      ) : (
        <button type="submit" disabled={!available || pending} className="call-primary">
          {step === 'time' ? (french ? 'Continuer' : 'Continue')
            : pending ? (french ? 'Envoi…' : 'Sending…')
              : (french ? 'Envoyer la demande' : 'Send request')}
          {step === 'time' ? <ArrowRight size={16} aria-hidden="true" /> : <Send size={16} aria-hidden="true" />}
        </button>
      )}
    </form>
  )
}
