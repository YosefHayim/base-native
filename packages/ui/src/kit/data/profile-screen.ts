import type { ProfileNumber, ProfilePerson } from 'touchmade/profile-screen'

interface Profile {
  person: ProfilePerson
  numbers: ProfileNumber[]
}

// A sample person. Ask your own server here, and give back the same shape.
export async function loadProfile(): Promise<Profile> {
  return {
    person: {
      name: 'Noa Levi',
      userName: 'noa',
      line: 'Makes mugs, drinks tea.',
    },
    numbers: [
      { id: 'orders', amount: '38', label: 'Orders' },
      { id: 'friends', amount: '12', label: 'Friends' },
      { id: 'points', amount: '1,204', label: 'Points' },
    ],
  }
}
