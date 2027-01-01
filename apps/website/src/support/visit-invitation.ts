type Invitation = 'ticket' | 'support'

let invitationOfThisVisit: Invitation | null = null

// One visit gets one invitation: the discount ticket or the question for
// support, whichever comes first. A visit ends when the page is closed.
export function takeInvitation(invitation: Invitation): boolean {
  if (invitationOfThisVisit == null) {
    invitationOfThisVisit = invitation
  }

  return invitationOfThisVisit == invitation
}
