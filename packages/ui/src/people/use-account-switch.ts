import { useState } from 'react'
import { useOwnValue } from '../hooks/use-own-value'

interface AccountSwitchSettings {
  value: string | null | undefined
  defaultValue: string | null
  // The app opens the other account here. It can take a while, and it can fail.
  onSwitch: ((accountId: string) => Promise<void> | void) | undefined
  onOpened: (accountId: string) => void
  onFail: (accountId: string) => void
}

// The old account stays open until the new one is really there, so nobody
// writes in an account that they only think they are in.
export function useAccountSwitch({
  value,
  defaultValue,
  onSwitch,
  onOpened,
  onFail,
}: AccountSwitchSettings) {
  const [currentId, setCurrentId] = useOwnValue(value, defaultValue)
  const [openingId, setOpeningId] = useState<string | null>(null)
  const [failedId, setFailedId] = useState<string | null>(null)

  async function openAccount(accountId: string) {
    setFailedId(null)
    setOpeningId(accountId)

    try {
      await onSwitch?.(accountId)
    } catch {
      setOpeningId(null)
      setFailedId(accountId)
      onFail(accountId)
      return
    }

    setOpeningId(null)
    setCurrentId(accountId)
    onOpened(accountId)
  }

  function switchTo(accountId: string) {
    // Two at once could end in either of them.
    if (openingId == null) {
      openAccount(accountId)
    }
  }

  // The app can still open it in another way, and then nothing is wrong.
  function readFailedId(): string | null {
    if (failedId == currentId) {
      return null
    }

    return failedId
  }

  function forgetFailure() {
    setFailedId(null)
  }

  return {
    currentId,
    openingId,
    failedId: readFailedId(),
    switchTo,
    forgetFailure,
  }
}
