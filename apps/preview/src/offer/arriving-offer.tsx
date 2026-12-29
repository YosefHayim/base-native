import { useEffect, useEffectEvent, useRef } from 'react'

import { statistics } from '@/statistics/statistics'
import { takeInvitation } from '@/support/visit-invitation'

import { addSecond, chooseOfferPlace, startVisit } from './arrival-rules'
import { isConsentOpen, isPageBusy } from './busy-page'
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
  const isOpen = offer.presence == 'open'

  async function saveAndRemember(email: string) {
    const answer = await saveEmail(email)

    offerMemory.keepEmail(email)

    return answer
  }

  function closeAndRemember() {
    offerMemory.keepClosing(Date.now())
    offer.close()
  }

  // Whoever opens the ticket from its tab is not asked for support as well.
  function openFromTab() {
    takeInvitation('ticket')
    offer.open()
  }

  const countSecond = useEffectEvent(function countSecond() {
    // A page in a hidden tab isn't being used, and the question about cookies
    // goes first.
    if (document.hidden || isConsentOpen()) {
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

    // Only a way back to a ticket of another visit, so it asks nobody anything.
    if (place == 'tab') {
      offer.showTab(memory.savedEmail)
    }

    // Whoever was asked for support in this visit gets no ticket as well.
    if (place == 'popup' && takeInvitation('ticket')) {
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

  useEffect(
    function countOpenedOffer() {
      if (isOpen) {
        statistics.count('offer_opened')
      }
    },
    [isOpen],
  )

  return (
    <ShownOffer
      offer={{ ...offer, open: openFromTab, close: closeAndRemember }}
    />
  )
}
