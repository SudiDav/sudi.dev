import { Resend } from 'resend'
import { createHash } from 'node:crypto'
import { callInvitation } from './call-invitation'
import { callRequestBody, isCallMailbox, type CallRequest } from './call-request'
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

// Calendar addresses use bare mailboxes even when Resend gets a display name.
function calendarAddress(value: string | undefined) {
  if (!value || /[\r\n]/.test(value)) return
  const address = (value.match(/^[^<>]*<([^<>]+)>\s*$/)?.[1] ?? value).trim()
  return isCallMailbox(address) ? address : undefined
}

export function callRequestsConfigured() {
  return emailConfigured() && Boolean(calendarAddress(ownerAddress()) && calendarAddress(FROM))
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

function callDigest(...parts: string[]) {
  return createHash('sha256').update(JSON.stringify(parts)).digest('hex')
}

/** Send only to the owner. Their calendar replies to the person who proposed the call. */
export async function notifyCallRequest(call: CallRequest): Promise<SendResult> {
  const recipient = ownerAddress()
  const attendee = calendarAddress(recipient)
  const sentBy = calendarAddress(FROM)
  const replyTo = call.email.trim()
  if (!recipient || !attendee || !sentBy || !isCallMailbox(replyTo)) {
    return { sent: false, reason: 'Invalid call mailbox' }
  }

  const french = call.locale === 'fr'
  const subject = french ? 'Demande d’appel gratuit de 30 minutes' : 'A free 30-minute call request'
  const text = callRequestBody({ ...call, email: replyTo })
  // Cached forms have no issue time. Keep the server clock out of both
  // identities so a retry on another worker cannot send a second invitation.
  const uid = `${callDigest(attendee, replyTo, call.startsAt, call.issuedAt ?? '')}@sudi.dev`
  const calendar = callInvitation({
    uid,
    issuedAt: call.issuedAt ?? new Date().toISOString(),
    startsAt: call.startsAt,
    organizer: replyTo,
    attendee,
    sentBy,
    summary: french ? `Appel avec ${replyTo}` : `Call with ${replyTo}`,
    description: text,
  })
  const key = `call-request-${callDigest(FROM, recipient, replyTo, subject, text, uid)}`
  return send(subject, text, key, { replyTo, calendar })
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
  invitation?: { replyTo: string; calendar: string },
): Promise<SendResult> {
  const key = process.env.RESEND_API_KEY
  const to = ownerAddress()
  if (!key) return { sent: false, reason: 'RESEND_API_KEY not set' }
  if (!to) return { sent: false, reason: 'CONTACT_EMAIL not set' }

  try {
    const meeting = invitation && {
      replyTo: invitation.replyTo,
      attachments: [{
        filename: 'invite.ics',
        contentType: 'text/calendar; method=REQUEST; charset=UTF-8',
        content: Buffer.from(invitation.calendar, 'utf8').toString('base64'),
      }],
    }
    const payload = { from: FROM, to, subject, text, ...meeting }
    const result = idempotencyKey
      ? await new Resend(key).emails.send(payload, { idempotencyKey })
      : await new Resend(key).emails.send(payload)
    const { data, error } = result
    if (error) return { sent: false, reason: error.message }
    if (invitation && !data?.id) {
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
