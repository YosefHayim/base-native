import type { InvitedFriend } from 'touchmade/invite-screen'

interface Invitation {
  personName: string
  link: string
  code: string
  friends: InvitedFriend[]
}

// A sample invitation. Ask your own server here, and give back the same shape.
export async function loadInvitation(): Promise<Invitation> {
  return {
    personName: 'Noa Levi',
    link: 'https://example.com/invite/noa',
    code: 'NOA-24',
    friends: [
      { id: 'ben', name: 'Ben', hasJoined: true, line: 'Joined yesterday' },
      { id: 'maya', name: 'Maya', hasJoined: false },
    ],
  }
}
