import { Link } from 'expo-router'
import {
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type SubmitEvent,
  useEffect,
  useEffectEvent,
  useRef,
} from 'react'
import { StyleSheet } from 'react-native'
import { BrandWord } from 'touchmade/brand-mark'
import { useDirection } from 'touchmade/direction'
import { Icon } from 'touchmade/icon'
import { type ButtonStatus, StatusButton } from 'touchmade/status-button'
import { TextField } from 'touchmade/text-field'
import { hasEmailShape } from 'touchmade-source/screens/email-address'
import { suggestEmail } from 'touchmade-source/screens/email-typo'

import { isPageBusy } from './busy-page'
import { Engraving } from './engraving'
import { Ticket } from './ticket'
import type { Offer, OfferStep } from './use-offer'
import type { TearStage } from './use-tear'
import { type OfferWords, offerWords } from './words'

interface OfferPopupProps {
  offer: Offer
  isPhone: boolean
}

const FIELD_LETS_GO_MILLISECONDS = 60

export function OfferPopup({ offer, isPhone }: OfferPopupProps) {
  const { step, email } = offer
  const words = offerWords[useDirection()]
  const popup = useRef<HTMLElement>(null)
  const stage = pickTearStage(step, email)

  // A menu or a dialog that was opened over the ticket closes first.
  const closeWithEscape = useEffectEvent(function closeWithEscape(
    event: KeyboardEvent,
  ) {
    if (event.key == 'Escape' && isPageBusy() == false) {
      offer.close()
    }
  })

  useEffect(function listenForEscape() {
    window.addEventListener('keydown', closeWithEscape)

    return function stopListening() {
      window.removeEventListener('keydown', closeWithEscape)
    }
  }, [])

  // On the desktop the reader keeps the focus. On a phone the dialog takes it,
  // and gives it back when it goes away.
  useEffect(
    function takeFocusOnPhone() {
      if (isPhone == false) {
        return
      }

      const focusedBefore = document.activeElement

      popup.current?.focus({ preventScroll: true })

      return function giveFocusBack() {
        if (focusedBefore instanceof HTMLElement) {
          focusedBefore.focus({ preventScroll: true })
        }
      }
    },
    [isPhone],
  )

  // The field gives up the keyboard right after Enter and while it is sending.
  // Who is working in the ticket stays in it, and nobody else is moved.
  useEffect(
    function keepPlaceInTicket() {
      if (step == 'offer' || step == 'sending') {
        return
      }

      const waiting = setTimeout(function returnToTicket() {
        const focused = document.activeElement
        const isWorkingElsewhere =
          focused != document.body && popup.current?.contains(focused) == false

        if (isWorkingElsewhere) {
          return
        }

        if (step == 'wrong' || step == 'failed') {
          popup.current?.querySelector('input')?.focus({ preventScroll: true })
          return
        }

        popup.current?.focus({ preventScroll: true })
      }, FIELD_LETS_GO_MILLISECONDS)

      return function stopWaiting() {
        clearTimeout(waiting)
      }
    },
    [step],
  )

  function closeOnPressOutside(event: ReactMouseEvent<HTMLElement>) {
    const isOnTicket =
      event.target instanceof Element &&
      event.target.closest('.offer-ticket') != null

    if (isPhone && isOnTicket == false) {
      offer.close()
    }
  }

  function keepFocusInside(event: ReactKeyboardEvent<HTMLElement>) {
    if (isPhone == false || event.key != 'Tab' || popup.current == null) {
      return
    }

    const reachable = [
      ...popup.current.querySelectorAll<HTMLElement>('input, button, a[href]'),
    ].filter(function canBeReached(control) {
      return control.closest('[inert]') == null && control.tabIndex >= 0
    })
    const first = reachable.at(0)
    const last = reachable.at(-1)
    const isAtStart =
      document.activeElement == first || document.activeElement == popup.current

    if (event.shiftKey && isAtStart) {
      event.preventDefault()
      last?.focus()
    }

    if (event.shiftKey == false && document.activeElement == last) {
      event.preventDefault()
      first?.focus()
    }
  }

  function saveTypedEmail() {
    void offer.save(email)
  }

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: Escape and the X do the same
    // biome-ignore lint/a11y/noStaticElementInteractions: a press beside the dialog closes it
    <div
      className="offer-place"
      data-leaving={offer.presence == 'leaving'}
      onAnimationEnd={function removeWhenGone(event) {
        if (event.animationName.startsWith('offer-leave')) {
          offer.finishLeaving()
        }
      }}
      onClick={closeOnPressOutside}
    >
      <section
        aria-label={words.offer}
        aria-modal={isPhone}
        className="offer-popup"
        ref={popup}
        role="dialog"
        tabIndex={-1}
        onKeyDown={keepFocusInside}
      >
        <Ticket
          canTear={hasEmailShape(email) && suggestEmail(email) == null}
          stage={stage}
          stub={<EmailStub offer={offer} stage={stage} words={words} />}
          onTornByHand={saveTypedEmail}
        >
          <div className="offer-art" data-saved={offer.isSaved}>
            <Engraving />
          </div>

          <div className="offer-head">
            <BrandWord label="Touchmade" />
            <button
              aria-label={words.close}
              className="offer-close"
              type="button"
              onClick={offer.close}
            >
              <Icon height={18} name="close" width={18} />
            </button>
          </div>

          <p className="offer-number">
            <span>{words.number}</span>
            <small>{words.off}</small>
          </p>

          <OfferText offer={offer} words={words} />
        </Ticket>
      </section>
    </div>
  )
}

interface OfferTextProps {
  offer: Offer
  words: OfferWords
}

// Both texts lie on the same place, so the ticket keeps its size.
function OfferText({ offer, words }: OfferTextProps) {
  const { step, email, isSaved } = offer

  return (
    <div className="offer-texts">
      <div className="offer-text" data-shown={isSaved == false} inert={isSaved}>
        <h2>{words.title}</h2>
        <p>{words.line}</p>
      </div>

      <div
        aria-live="polite"
        className="offer-text"
        data-shown={isSaved}
        inert={isSaved == false}
      >
        {step == 'joined' && (
          <>
            <h2>{words.joinedTitle}</h2>
            <p>
              {words.joinedBefore}
              <bdi>{email}</bdi>
              {words.joinedAfter}
            </p>
          </>
        )}

        {step == 'already' && (
          <>
            <h2>{words.alreadyTitle}</h2>
            <p>
              {words.alreadyBefore}
              <bdi>{email}</bdi>
              {words.alreadyAfter}
            </p>
          </>
        )}

        <Link className="offer-link" href="/components/tear-ticket">
          {words.kitLink}
        </Link>
      </div>
    </div>
  )
}

interface EmailStubProps {
  offer: Offer
  stage: TearStage
  words: OfferWords
}

function EmailStub({ offer, stage, words }: EmailStubProps) {
  const { step, email } = offer
  const isSent = step == 'sending' || offer.isSaved

  function saveByEnter(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    void offer.save(email)
  }

  function saveByButton() {
    void offer.save(email)
  }

  return (
    <form className="offer-form" noValidate onSubmit={saveByEnter}>
      <div className="offer-row">
        <TextField
          disabled={isSent}
          entrance="none"
          invalid={step == 'wrong'}
          kind="email"
          label={words.emailLabel}
          placeholder={words.emailExample}
          style={styles.email}
          value={email}
          onChangeText={offer.changeEmail}
        />
        <StatusButton
          entrance="none"
          label={step == 'failed' ? words.tryAgain : words.save}
          words={{ loading: words.sending }}
          status={pickButtonStatus(step)}
          onPress={saveByButton}
        />
      </div>

      <StubMessage offer={offer} stage={stage} words={words} />
    </form>
  )
}

// One line, always at the same place, so nothing moves when it changes.
function StubMessage({ offer, stage, words }: EmailStubProps) {
  const { step } = offer
  const suggestedEmail = suggestEmail(offer.email)

  if (step == 'wrong' && suggestedEmail != null) {
    return (
      <p className="offer-message" role="alert">
        {words.didYouMean}
        <button
          className="offer-link"
          type="button"
          onClick={function saveSuggestedEmail() {
            void offer.save(suggestedEmail)
          }}
        >
          <bdi>{suggestedEmail}</bdi>
        </button>
      </p>
    )
  }

  if (step == 'wrong') {
    return (
      <p className="offer-message" data-tone="bad" role="alert">
        {words.wrongEmail}
      </p>
    )
  }

  if (step == 'failed') {
    return (
      <p className="offer-message" data-tone="bad" role="alert">
        {words.failed}
      </p>
    )
  }

  if (stage == 'ready') {
    return <p className="offer-message">{words.pullHint}</p>
  }

  return <p className="offer-message">{words.emailUse}</p>
}

const styles = StyleSheet.create({
  email: {
    flexGrow: 1,
    flexShrink: 1,
    minWidth: 0,
  },
})

function pickButtonStatus(step: OfferStep): ButtonStatus {
  switch (step) {
    case 'sending':
      return 'loading'

    case 'joined':
    case 'already':
      return 'done'

    case 'offer':
    case 'wrong':
    case 'failed':
      return 'idle'
  }
}

function pickTearStage(step: OfferStep, email: string): TearStage {
  switch (step) {
    case 'sending':
      return 'waiting'

    case 'joined':
    case 'already':
      return 'loose'

    case 'wrong':
    case 'failed':
      return 'whole'

    case 'offer':
      if (hasEmailShape(email)) {
        return 'ready'
      }

      return 'whole'
  }
}
