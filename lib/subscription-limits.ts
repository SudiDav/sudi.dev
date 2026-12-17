import { createEmailLimiter } from './email-limits'

const reserve = createEmailLimiter()

export function reserveSubscription(address: string): boolean {
  return Boolean(reserve(address))
}
