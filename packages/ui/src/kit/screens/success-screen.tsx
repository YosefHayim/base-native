import { SuccessScreen } from 'touchmade/success-screen'

import { loadGoodNews } from '../data/success-screen'
import type { KitScreenProps } from '../kit-types'
import { useLoaded } from '../use-loaded'
import { WaitingScreen } from '../waiting-screen'

export function SuccessPage({ insets, goBack, goHome }: KitScreenProps) {
  const { loaded: goodNews, hasFailed, tryAgain } = useLoaded(loadGoodNews)

  if (goodNews == null) {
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
    <SuccessScreen
      facts={goodNews.facts}
      insets={insets}
      line={goodNews.line}
      title={goodNews.title}
      onDone={goHome}
    />
  )
}
