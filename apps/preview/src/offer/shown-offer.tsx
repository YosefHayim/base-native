import './offer.css'

import { createDesign } from 'touchmade/design'
import { DesignProvider } from 'touchmade/design-provider'
import { useDirection } from 'touchmade/direction'
import { usePageTheme } from '@/docs/theme/use-page-theme'
import { useIsPhone } from '@/docs/window/use-is-phone'
import { usePlaceAboveKeyboard } from '@/docs/window/use-place-above-keyboard'

import { OfferPopup } from './popup'
import type { Offer } from './use-offer'
import { offerWords } from './words'

interface ShownOfferProps {
  offer: Offer
}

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
