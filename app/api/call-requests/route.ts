import { isCallMailbox, type CallRequest } from '@/lib/call-request'
import { callRequestsConfigured, notifyCallRequest } from '@/lib/email'
import { createEmailLimiter } from '@/lib/email-limits'

const reserve = createEmailLimiter()
const maxBytes = 4096

function reply(status: number) {
  return Response.json({ ok: status === 200 }, { status, headers: { 'Cache-Control': 'no-store' } })
}

function parseCall(value: unknown): CallRequest | undefined {
  if (!value || typeof value !== 'object') return
  const { email, startsAt, timeZone, locale, note = '', issuedAt } = value as Record<string, unknown>
  if (!isCallMailbox(email)) return
  if (typeof startsAt !== 'string' || !/^\d{4}-\d\d-\d\dT\d\d:\d\d:00\.000Z$/.test(startsAt)) return
  const start = new Date(startsAt)
  if (!(start.getTime() > Date.now()) || start.toISOString() !== startsAt) return
  if (issuedAt !== undefined) {
    if (typeof issuedAt !== 'string' || issuedAt.length !== 24) return
    const issued = new Date(issuedAt)
    if (!(issued < start) || issued.toISOString() !== issuedAt) return
  }
  if (locale !== 'en' && locale !== 'fr') return
  if (typeof note !== 'string' || note.length > 500) return
  if (typeof timeZone !== 'string' || timeZone.length > 80) return
  try {
    const zone = new Intl.DateTimeFormat('en', { timeZone }).resolvedOptions().timeZone
    return { email, issuedAt, startsAt, timeZone: zone, locale, note: note.trim() }
  } catch {
    return
  }
}

export function GET() {
  return Response.json({ available: callRequestsConfigured() }, { headers: { 'Cache-Control': 'no-store' } })
}

export async function POST(request: Request) {
  const origin = request.headers.get('origin')
  if (origin && origin !== new URL(request.url).origin) return reply(403)
  if (request.headers.get('content-type')?.split(';')[0].trim() !== 'application/json') return reply(415)
  if (Number(request.headers.get('content-length')) > maxBytes) return reply(413)

  const reader = request.body?.getReader()
  if (!reader) return reply(400)
  let call: CallRequest | undefined
  try {
    const bytes = new Uint8Array(maxBytes)
    let size = 0
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      if (size + value.length > maxBytes) {
        await reader.cancel()
        return reply(413)
      }
      bytes.set(value, size)
      size += value.length
    }
    call = parseCall(JSON.parse(new TextDecoder().decode(bytes.subarray(0, size))))
  } catch {
    return reply(400)
  }
  if (!call) return reply(400)

  const release = reserve(call.email)
  if (!release) return reply(429)
  const result = await notifyCallRequest(call)
  if (result.sent) return reply(200)
  release()
  return reply(503)
}
