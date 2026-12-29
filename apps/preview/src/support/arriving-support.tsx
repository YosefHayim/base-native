import { useEffect, useEffectEvent, useState } from 'react'

import { isConsentOpen, isPageBusy } from '@/offer/busy-page'

import { copiedComponents } from './copied-components'
import type { SupportInvitation } from './invitation'
import type { SupportLook } from './support-look'
import { takeSupportMoment } from './support-moment'
import { isMomentToAsk } from './support-rules'

interface ArrivingSupportProps {
  look: SupportLook
  supportPage: string
}

interface ShownInvitation {
  Invitation: typeof SupportInvitation
  copiedNames: readonly string[]
}

const ONE_SECOND = 1000

// The invitation on the website: it looks once a second whether its moment is
// here. Its drawing is a script of its own, and nobody loads it before that.
export function ArrivingSupport({ look, supportPage }: ArrivingSupportProps) {
  const [shown, setShown] = useState<ShownInvitation | null>(null)

  const lookForMoment = useEffectEvent(async function lookForMoment() {
    const copiedNames = copiedComponents.list()
    const isMoment = isMomentToAsk({
      copiedCount: copiedNames.length,
      isConsentOpen: isConsentOpen(),
      isPageBusy: isPageBusy(),
    })

    // Whoever copied something often leaves for the editor. A page in a hidden
    // tab waits until they are back.
    if (document.hidden || isMoment == false || takeSupportMoment() == false) {
      return
    }

    try {
      const invitationFile = await import('./invitation')

      setShown({ Invitation: invitationFile.SupportInvitation, copiedNames })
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
          copiedNames={shown.copiedNames}
          look={look}
          supportPage={supportPage}
          onGone={takeAway}
        />
      )}
    </div>
  )
}
