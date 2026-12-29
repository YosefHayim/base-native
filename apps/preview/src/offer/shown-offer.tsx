import './offer.css'

import { useEffect, useSyncExternalStore } from 'react'
import { createDesign } from 'touchmade/design'
import { DesignProvider } from 'touchmade/design-provider'
import { useDirection } from 'touchmade/direction'

import { usePageTheme } from '@/docs/theme/use-page-theme'

import { OfferPopup } from './popup'
import type { Offer } from './use-offer'
import { offerWords } from './words'

interface ShownOfferProps {
  offer: Offer
}

const PHONE_WINDOW = '(width < 640px)'

// Large enough for a thumb, and letters that no phone zooms in on.
const thumbDesign = createDesign({ density: 'roomy' })
const pointerDesign = createDesign()

// The ticket in the corner or over a phone, or the tab that brings it back.
export function ShownOffer({ offer }: ShownOfferProps) {
  const themeMode = usePageTheme()
  const isPhone = useIsPhone()
  const words = offerWords[useDirection()]
  const isOpen = offer.presence == 'open'
  const isTicketShown = isOpen || offer.presence == 'leaving'

  usePlaceAboveKeyboard()

  return (
    <div className="offer">
      {isPhone && isTicketShown && (
        <div className="offer-scrim" data-leaving={isOpen == false} />
      )}

      {isTicketShown && (
        <DesignProvider
          colorMode={themeMode}
          design={isPhone ? thumbDesign : pointerDesign}
        >
          <OfferPopup isPhone={isPhone} offer={offer} />
        </DesignProvider>
      )}

      {offer.presence == 'closed' && (
        <button
          aria-label={offer.isSaved ? words.openSaved : words.open}
          className="offer-tab"
          data-saved={offer.isSaved}
          type="button"
          onClick={offer.open}
        >
          {words.number}
        </button>
      )}
    </div>
  )
}

function useIsPhone(): boolean {
  return useSyncExternalStore(followWindow, readIsPhone, readBuiltPage)
}

function followWindow(showNewWindow: () => void) {
  const phoneWindow = window.matchMedia(PHONE_WINDOW)

  phoneWindow.addEventListener('change', showNewWindow)

  return function stopFollowing() {
    phoneWindow.removeEventListener('change', showNewWindow)
  }
}

function readIsPhone() {
  return window.matchMedia(PHONE_WINDOW).matches
}

function readBuiltPage() {
  return false
}

// A phone's keyboard covers the page without changing its height. The place of
// the dialog is the part that is still seen.
function usePlaceAboveKeyboard() {
  useEffect(function followVisiblePart() {
    const visiblePart = window.visualViewport

    if (visiblePart == null) {
      return
    }

    function placeDialog() {
      if (visiblePart == null) {
        return
      }

      const { style } = document.documentElement

      style.setProperty('--seen-top', `${visiblePart.offsetTop}px`)
      style.setProperty('--seen-height', `${visiblePart.height}px`)
    }

    placeDialog()
    visiblePart.addEventListener('resize', placeDialog)
    visiblePart.addEventListener('scroll', placeDialog)

    return function stopFollowing() {
      visiblePart.removeEventListener('resize', placeDialog)
      visiblePart.removeEventListener('scroll', placeDialog)
    }
  }, [])
}
