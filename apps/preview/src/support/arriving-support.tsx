import { useEffect, useEffectEvent, useState } from 'react'

import { isConsentOpen, isPageBusy } from '@/offer/busy-page'

import { copiedComponents } from './copied-components'
import type { SupportInvitation } from './invitation'
import { takeSupportMoment } from './support-moment'
import { isMomentToAsk } from './support-rules'

interface ArrivingSupportProps {
  supportPage: string
}

interface ShownInvitation {
  Invitation: typeof SupportInvitation
  copiedCount: number
}

const ONE_SECOND = 1000

// The invitation on the website: it looks once a second whether its moment is
// here. Its drawing is a script of its own, and nobody loads it before that.
export function ArrivingSupport({ supportPage }: ArrivingSupportProps) {
  const [shown, setShown] = useState<ShownInvitation | null>(null)

  const lookForMoment = useEffectEvent(async function lookForMoment() {
    const copiedCount = copiedComponents.list().length
    const isMoment = isMomentToAsk({
      copiedCount,
      isConsentOpen: isConsentOpen(),
      isPageBusy: isPageBusy(),
      windowHeight: window.innerHeight,
    })

    // Whoever copied something often leaves for the editor. A page in a hidden
    // tab waits until they are back.
    if (document.hidden || isMoment == false || takeSupportMoment() == false) {
      return
    }

    try {
      const invitationFile = await import('./invitation')

      setShown({ Invitation: invitationFile.SupportInvitation, copiedCount })
    } catch (error) {
      console.warn('The invitation to support could not be loaded.', error)
    }
  })

  useEffect(function waitForMoment() {
    const looking = setInterval(function look() {
      void lookForMoment()
    }, ONE_SECOND)

    return function stopLooking() {
      clearInterval(looking)
    }
  }, [])

  function takeAway() {
    setShown(null)
  }

  // A screen reader reads out what arrives in here, without moving anybody.
  return (
    <div aria-live="polite" className="support">
      {shown != null && (
        <shown.Invitation
          copiedCount={shown.copiedCount}
          supportPage={supportPage}
          onGone={takeAway}
        />
      )}
    </div>
  )
}
