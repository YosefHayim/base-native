import { LegalScreen } from 'touchmade/legal-screen'

import { loadLegalText } from '../data/legal-screen'
import type { KitScreenProps } from '../kit-types'
import { useLoaded } from '../use-loaded'
import { WaitingScreen } from '../waiting-screen'

export function LegalPage({ insets, goBack }: KitScreenProps) {
  const { loaded: legalText, hasFailed, tryAgain } = useLoaded(loadLegalText)

  if (legalText == null) {
    return (
      <WaitingScreen
        hasFailed={hasFailed}
        insets={insets}
        onBack={goBack}
        onRetry={tryAgain}
      />
    )
  }

  return (
    <LegalScreen
      insets={insets}
      sections={legalText.sections}
      title={legalText.title}
      updatedOn={legalText.updatedOn}
      onBack={goBack}
    />
  )
}
