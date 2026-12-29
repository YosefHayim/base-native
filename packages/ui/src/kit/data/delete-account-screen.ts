import type {
  AccountLoss,
  LeavingReason,
} from 'touchmade/delete-account-screen'

interface Leaving {
  losses: AccountLoss[]
  reasons: LeavingReason[]
}

// Sample numbers. Ask your own server here, and give back the same shape.
export async function loadLeaving(): Promise<Leaving> {
  return {
    losses: [
      { id: 'orders', count: 38, label: 'orders' },
      { id: 'messages', count: 214, label: 'messages' },
    ],
    reasons: [
      { id: 'emails', label: 'Too many emails' },
      { id: 'unused', label: 'I don’t use it' },
      { id: 'other', label: 'Something else' },
    ],
  }
}

// Ask your own server to delete the account here.
export async function deleteAccount(_answer: { reasonId: string | null }) {}
