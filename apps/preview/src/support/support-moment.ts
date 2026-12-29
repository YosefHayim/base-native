import { supportMemory } from './support-memory'
import { readSupportPage } from './support-page'
import { takeInvitation } from './visit-invitation'

// Asks once in 90 days, and never in a visit that had the discount ticket.
// Whoever takes the moment has to ask.
export function takeSupportMoment(): boolean {
  const now = Date.now()

  if (readSupportPage() == '' || supportMemory.isResting(now)) {
    return false
  }

  if (takeInvitation('support') == false) {
    return false
  }

  return supportMemory.keepAsking(now)
}
