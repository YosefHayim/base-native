import type { DrawnPerson } from '../people-description'

export interface SwitcherAccount {
  id: string
  name: string
  // Tells two accounts with one name apart, such as an email or "12 members".
  line?: string
  // A workspace gets a square picture, a person a round one.
  kind?: 'person' | 'workspace'
  // The address of a photo. Without one a person is drawn, and a workspace
  // shows its first letters.
  photo?: string
  // How the drawn person looks, as in Avatar.
  person?: Partial<DrawnPerson>
  unreadCount?: number
  // Its session ended, such as after a new password. Then it can't be opened
  // before somebody signs in again.
  signedOut?: boolean
}

export function findAccount(
  accounts: readonly SwitcherAccount[],
  accountId: string | null,
): SwitcherAccount | null {
  const foundAccount = accounts.find(function isWanted(account) {
    return account.id == accountId
  })

  return foundAccount ?? null
}

// Nobody can read in an account that is signed out, so its count is old.
export function readUnreadCount({
  unreadCount = 0,
  signedOut = false,
}: SwitcherAccount): number {
  if (signedOut || Number.isFinite(unreadCount) == false) {
    return 0
  }

  return Math.max(Math.floor(unreadCount), 0)
}

// The open account shows its own news. The button only tells about the others.
export function countUnreadElsewhere(
  accounts: readonly SwitcherAccount[],
  currentId: string | null,
): number {
  let unreadElsewhere = 0

  for (const account of accounts) {
    if (account.id != currentId) {
      unreadElsewhere += readUnreadCount(account)
    }
  }

  return unreadElsewhere
}

// With one account, and no way to add another, there is nothing to open.
export function hasSomethingToChoose(
  accounts: readonly SwitcherAccount[],
  currentId: string | null,
  canSignIn: boolean,
): boolean {
  return accounts.some(function isWorthOpening({ id, signedOut = false }) {
    return id != currentId || (signedOut && canSignIn)
  })
}
