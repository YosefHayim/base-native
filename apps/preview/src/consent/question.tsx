import { Icon } from 'touchmade/icon'

import type { Consent } from './use-consent'
import { words } from './words'

interface QuestionProps {
  consent: Consent
}

export function Question({ consent }: QuestionProps) {
  return (
    <div className="consent-question" inert={consent.answer != null}>
      <h2>{words.question}</h2>
      <button
        aria-expanded={consent.isSettingsOpen}
        className="consent-settings-button"
        type="button"
        onClick={consent.toggleSettings}
      >
        <Icon color="currentColor" height={16} name="cookie" width={16} />
        {words.settings}
      </button>
    </div>
  )
}
