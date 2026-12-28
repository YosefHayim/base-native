import { useEffect, useEffectEvent, useRef } from 'react'

import { addSecond, chooseOfferPlace, startVisit } from './arrival-rules'
import { isPageBusy } from './busy-page'
import { offerMemory } from './device-memory'
import type { SavedAnswer } from './save-email'
import { ShownOffer } from './shown-offer'
import { useOffer } from './use-offer'

interface ArrivingOfferProps {
  pathname: string
  saveEmail: (email: string) => Promise<SavedAnswer>
}

const ONE_SECOND = 1000

// The offer on the website: it looks once a second whether its moment is here.
export function ArrivingOffer({ pathname, saveEmail }: ArrivingOfferProps) {
  const offer = useOffer(saveAndRemember)
  const visit = useRef(startVisit(pathname))
  const isWaiting = offer.presence == 'away'

  async function saveAndRemember(email: string) {
    const answer = await saveEmail(email)

    offerMemory.keepEmail(email)

    return answer
  }

  function closeAndRemember() {
    offerMemory.keepClosing(Date.now())
    offer.close()
  }

  const countSecond = useEffectEvent(function countSecond() {
    // A page in a hidden tab isn't being used.
    if (document.hidden) {
      return
    }

    visit.current = addSecond(visit.current, pathname)

    const memory = offerMemory.read()
    const place = chooseOfferPlace({
      memory,
      visit: visit.current,
      now: Date.now(),
      isPageBusy: isPageBusy(),
    })

    if (place == 'tab') {
      offer.showTab(memory.savedEmail)
    }

    if (place == 'popup') {
      offer.open()
    }
  })

  useEffect(
    function waitForMoment() {
      if (isWaiting == false) {
        return
      }

      const counting = setInterval(function count() {
        countSecond()
      }, ONE_SECOND)

      return function stopCounting() {
        clearInterval(counting)
      }
    },
    [isWaiting],
  )

  return <ShownOffer offer={{ ...offer, close: closeAndRemember }} />
}
