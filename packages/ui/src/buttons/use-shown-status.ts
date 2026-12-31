import { useEffect, useEffectEvent, useState } from 'react'
import type { ButtonStatus } from './status-button-places'

interface FollowedStatus {
  status: ButtonStatus
  hasTurnedBack: boolean
}

interface ShownStatusOptions {
  onStatusChange: ((nextStatus: ButtonStatus) => void) | undefined
  // A reason takes time to read, so it stays until the next try.
  staysFailed: boolean
}

// Done and failed show for a moment, then the button is itself again, even when
// the app never sets the status back.
export function useShownStatus(
  status: ButtonStatus,
  { onStatusChange, staysFailed }: ShownStatusOptions,
): ButtonStatus {
  const [followed, setFollowed] = useState<FollowedStatus>({
    status,
    hasTurnedBack: false,
  })

  if (followed.status != status) {
    setFollowed({ status, hasTurnedBack: false })
  }

  const turnBack = useEffectEvent(function turnBack() {
    setFollowed({ status, hasTurnedBack: true })
    onStatusChange?.('idle')
  })

  useEffect(
    function turnBackAfterAMoment() {
      if (hasEnded(status) == false) {
        return
      }

      if (status == 'failed' && staysFailed) {
        return
      }

      const restTimer = setTimeout(function rest() {
        turnBack()
      }, ENDING_MILLISECONDS)

      return function stopWaiting() {
        clearTimeout(restTimer)
      }
    },
    [status, staysFailed],
  )

  if (followed.hasTurnedBack && followed.status == status) {
    return 'idle'
  }

  return status
}

function hasEnded(status: ButtonStatus): boolean {
  return status == 'done' || status == 'failed'
}

const ENDING_MILLISECONDS = 2000
