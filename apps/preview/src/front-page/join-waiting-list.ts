export type JoinAnswer = 'check-your-inbox' | 'wrong' | 'too-many' | 'failed'

interface JoinRequest {
  bookingServer: string
  email: string
  // Only a robot fills in the field that nobody sees.
  robotTrap: string
}

// The server never tells whether an address was on the list already.
export async function joinWaitingList({
  bookingServer,
  email,
  robotTrap,
}: JoinRequest): Promise<JoinAnswer> {
  try {
    const response = await fetch(`${bookingServer}/waiting-list`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, appName: 'booking', robotTrap }),
    })

    switch (response.status) {
      case 202:
        return 'check-your-inbox'

      case 400:
        return 'wrong'

      case 429:
        return 'too-many'

      default:
        return 'failed'
    }
  } catch (error) {
    console.warn('The waiting list did not answer.', error)

    return 'failed'
  }
}
