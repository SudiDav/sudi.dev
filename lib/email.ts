import { Resend } from 'resend'
import { createHash } from 'node:crypto'
import type { Post } from './content.types'
import { SITE_URL } from './site'

/**
 * Outbound email.
 *
 * Every function here reports a soft provider result when RESEND_API_KEY is
 * unset, so the site runs unchanged locally and in any environment where email
 * is not configured. Newsletter storage and owner notification are tracked
 * separately so a notification failure never costs a saved subscriber.
 */
const FROM = process.env.EMAIL_FROM ?? 'sudi.dev <onboarding@resend.dev>'

export function emailConfigured() {
  return Boolean(process.env.RESEND_API_KEY)
}

function ownerAddress() {
  return process.env.CONTACT_EMAIL ?? process.env.ADMIN_EMAIL
}

export function callRequestsConfigured() {
  return emailConfigured() && Boolean(ownerAddress())
}

export type SendResult = { sent: boolean; reason?: string }

/** Emails the owner a link to review a weekly post draft in the admin. */
export function notifyWeeklyDraft(post: Post): Promise<SendResult> {
  return send(
    `Your weekly article draft: ${post.title}`,
    [
      post.excerpt,
      '',
      `Review and edit this draft: ${SITE_URL}/admin/posts/${post.slug}/edit`,
    ].join('\n'),
  )
}

/** Sends the owner a visitor's request for a free 30-minute call. */
export function notifyCallRequest(
  replyTo: string,
  text: string,
  locale: 'en' | 'fr',
): Promise<SendResult> {
  const recipient = ownerAddress() ?? ''
  const normalizedReplyTo = replyTo.trim()
  const subject = locale === 'fr'
    ? 'Demande d’appel gratuit de 30 minutes'
    : 'A free 30-minute call request'
  const idempotencyKey = `call-request-${createHash('sha256')
    .update(JSON.stringify(['call-request', FROM, recipient, normalizedReplyTo, subject, text]))
    .digest('hex')}`

  return send(subject, text, idempotencyKey, normalizedReplyTo, true)
}

export type SubscriptionOutcome =
  | { ok: true; warning?: string }
  | { ok: false; error: string }

export type AudienceContactSummary = {
  id: string
  email: string
  createdAt: string
  unsubscribed: boolean
}

export type AudienceContactsOutcome =
  | { ok: true; contacts: AudienceContactSummary[]; hasMore: boolean }
  | { ok: false; error: string }

export function subscriptionOutcome(stored: SendResult, notified: SendResult): SubscriptionOutcome {
  if (!stored.sent) {
    return {
      ok: false,
      error: 'We could not save your subscription right now. Please try again.',
    }
  }
  if (!notified.sent) {
    return {
      ok: true,
      warning: 'Subscription saved, but the owner notification could not be sent.',
    }
  }
  return { ok: true }
}

async function send(
  subject: string,
  text: string,
  idempotencyKey?: string,
  replyTo?: string,
  requireProviderAcceptance = false,
): Promise<SendResult> {
  const key = process.env.RESEND_API_KEY
  const to = ownerAddress()
  if (!key) return { sent: false, reason: 'RESEND_API_KEY not set' }
  if (!to) return { sent: false, reason: 'CONTACT_EMAIL not set' }

  try {
    const payload = { from: FROM, to, ...(replyTo ? { replyTo } : {}), subject, text }
    const result = idempotencyKey
      ? await new Resend(key).emails.send(payload, { idempotencyKey })
      : await new Resend(key).emails.send(payload)
    const { data, error } = result
    if (error) return { sent: false, reason: error.message }
    if (requireProviderAcceptance && !data?.id) {
      return { sent: false, reason: 'provider did not accept call request' }
    }
    return { sent: true }
  } catch (error) {
    return { sent: false, reason: error instanceof Error ? error.message : 'send failed' }
  }
}

/** Tells you someone signed up. */
export function notifyNewSubscriber(address: string) {
  const normalizedAddress = address.trim().toLowerCase()
  const to = ownerAddress() ?? ''
  const idempotencyKey = `newsletter-notice-${createHash('sha256')
    .update(JSON.stringify(['newsletter-owner-notice', normalizedAddress, to, FROM]))
    .digest('hex')}`

  return send(
    `New subscriber: ${normalizedAddress}`,
    [
      `${normalizedAddress} just subscribed to the sudi.dev newsletter.`,
      '',
      'The list lives in your Resend audience — not in the repo, so that',
      'subscriber addresses are never published alongside the source.',
    ].join('\n'),
    idempotencyKey,
  )
}

/**
 * Add the address to the Resend audience.
 *
 * This replaces writing subscribers into the repository. The repo is public so
 * that GitHub Discussions can back the comments, which makes it the wrong place
 * for anyone's email address.
 *
 * Like sending, this is a no-op when unconfigured — reported, never thrown.
 */
export async function addToAudience(address: string): Promise<SendResult> {
  const key = process.env.RESEND_API_KEY
  const audienceId = process.env.RESEND_AUDIENCE_ID
  if (!key) return { sent: false, reason: 'RESEND_API_KEY not set' }
  if (!audienceId) return { sent: false, reason: 'RESEND_AUDIENCE_ID not set' }

  try {
    const { error } = await new Resend(key).contacts.create({
      email: address,
      audienceId,
      unsubscribed: false,
    })
    return error ? { sent: false, reason: error.message } : { sent: true }
  } catch (error) {
    return { sent: false, reason: error instanceof Error ? error.message : 'contact create failed' }
  }
}

/** List the configured audience for the protected admin UI. */
export async function listAudienceContacts(): Promise<AudienceContactsOutcome> {
  const key = process.env.RESEND_API_KEY
  const audienceId = process.env.RESEND_AUDIENCE_ID
  if (!key) return { ok: false, error: 'RESEND_API_KEY not set' }
  if (!audienceId) return { ok: false, error: 'RESEND_AUDIENCE_ID not set' }

  try {
    const { data, error } = await new Resend(key).contacts.list({ audienceId, limit: 100 })
    if (error) return { ok: false, error: error.message }
    return {
      ok: true,
      contacts: (data?.data ?? []).map((contact) => ({
        id: contact.id,
        email: contact.email,
        createdAt: contact.created_at,
        unsubscribed: contact.unsubscribed,
      })),
      hasMore: data?.has_more ?? false,
    }
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : 'contact list failed' }
  }
}
