import './consent.css'

import {
  type AnimationEvent as ReactAnimationEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  useEffect,
  useRef,
} from 'react'
import { createDesign } from 'touchmade/design'
import { DesignProvider } from 'touchmade/design-provider'
import type { ThemeMode } from 'touchmade/theme-toggle'

import { AnswerButtons } from './answer-buttons'
import { AnswerText } from './answer-text'
import { CloseButton } from './close-button'
import type { PurposeId } from './purposes'
import { Question } from './question'
import { RisingHearts } from './rising-hearts'
import { SettingsSwitches } from './settings-switches'
import { useConsent } from './use-consent'
import { words } from './words'

// Large enough for a thumb. On the dark paper of the banner the kit's own gray
// can't be told apart, so both answers get a lighter one.
const thumbDesign = createDesign({
  density: 'roomy',
  dark: {
    background: '#222328',
    secondary: '#393b43',
    secondaryPressed: '#474953',
  },
})

interface ConsentBannerProps {
  themeMode: ThemeMode
  savedIds: readonly PurposeId[]
  isReopened: boolean
  onAnswer: (acceptedIds: readonly PurposeId[]) => void
  // The banner has left the window.
  onGone: () => void
}

// Asks once and quietly: the page above can be read, scrolled and used.
export function ConsentBanner({
  themeMode,
  savedIds,
  isReopened,
  onAnswer,
  onGone,
}: ConsentBannerProps) {
  const card = useRef<HTMLElement>(null)
  const consent = useConsent({ savedIds, isReopened, onAnswer })
  const isAnswered = consent.answer != null
  const hasCloseButton = isReopened && isAnswered == false

  // By itself the banner never takes the focus. Who opened or answered it is
  // already there, and the pressed button goes away.
  useEffect(
    function keepFocusInBanner() {
      if (isReopened || isAnswered) {
        card.current?.focus({ preventScroll: true })
      }
    },
    [isReopened, isAnswered],
  )

  // Escape puts things away. It is never an answer.
  function closeWithEscape(event: ReactKeyboardEvent) {
    if (event.key != 'Escape') {
      return
    }

    if (isReopened || isAnswered) {
      consent.close()

      return
    }

    if (consent.isSettingsOpen) {
      consent.toggleSettings()
    }
  }

  function followAnimation(event: ReactAnimationEvent) {
    // There was time to read the thank you.
    if (event.animationName == 'consent-stay') {
      consent.close()
    }

    if (event.animationName == 'consent-leave') {
      onGone()
    }
  }

  return (
    <DesignProvider colorMode={themeMode} design={thumbDesign}>
      <div className="consent">
        <section
          aria-label={words.banner}
          className="consent-card"
          data-answer={consent.answer}
          data-open={consent.isSettingsOpen}
          data-step={consent.step}
          ref={card}
          role="dialog"
          tabIndex={-1}
          onAnimationEnd={followAnimation}
          onKeyDown={closeWithEscape}
        >
          <div className="consent-words">
            <Question consent={consent} />
            <AnswerText consent={consent} />
          </div>
          <SettingsSwitches consent={consent} />
          <AnswerButtons consent={consent} />
          {consent.answer == 'ok' && <RisingHearts />}
          {hasCloseButton && <CloseButton onClose={consent.close} />}
        </section>
      </div>
    </DesignProvider>
  )
}
