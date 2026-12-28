import { supportMemory } from './support-memory'
import { readSupportPage } from './support-page'
import { takeInvitation } from './visit-invitation'

// Asking for support happens once ever, and never in a visit that had the
// discount ticket. Whoever takes the moment has to ask.
export function takeSupportMoment(): boolean {
  if (readSupportPage() == '' || supportMemory.wasAsked()) {
    return false
  }

  if (takeInvitation('support') == false) {
    return false
  }

  supportMemory.keepAsking(Date.now())

  return true
}
