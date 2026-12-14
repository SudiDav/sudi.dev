import 'server-only'
import { createHash } from 'node:crypto'

const GLOBAL_WINDOW_MS = 60_000
const ADDRESS_WINDOW_MS = 10 * 60_000
const GLOBAL_REQUEST_LIMIT = 20
const MAX_ADDRESS_ENTRIES = 200

/** Each public form has a separate, process-local budget. Reserve before any provider work. */
export function createEmailLimiter() {
  const acceptedAt: number[] = []
  const reservations = new Map<string, number>()

  return function reserve(address: string) {
    const now = Date.now()
    while (acceptedAt.length && now - acceptedAt[0] >= GLOBAL_WINDOW_MS) acceptedAt.shift()
    for (const [key, expiry] of reservations) {
      if (expiry <= now) reservations.delete(key)
    }

    if (acceptedAt.length >= GLOBAL_REQUEST_LIMIT || reservations.size >= MAX_ADDRESS_ENTRIES) return
    const digest = createHash('sha256').update(address.trim().toLowerCase()).digest('hex')
    if (reservations.has(digest)) return

    const expiry = now + ADDRESS_WINDOW_MS
    reservations.set(digest, expiry)
    acceptedAt.push(now)

    // Allow a failed send to be retried without refunding the global budget.
    return () => {
      if (reservations.get(digest) === expiry) reservations.delete(digest)
    }
  }
}
