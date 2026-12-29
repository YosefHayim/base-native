import { PaywallScreen } from 'touchmade/paywall-screen'

import { loadOffer, restorePurchase, subscribe } from '../data/paywall-screen'
import type { KitScreenProps } from '../kit-types'
import { useLoaded } from '../use-loaded'
import { WaitingScreen } from '../waiting-screen'

export function PaywallPage({ insets, openScreen, goBack }: KitScreenProps) {
  const { loaded: offer, hasFailed, tryAgain } = useLoaded(loadOffer)

  async function handleSubscribe(planId: string) {
    const problem = await subscribe(planId)

    if (problem == null) {
      openScreen('success-screen')
    }

    return problem
  }

  function handleLegalText() {
    openScreen('legal-screen')
  }

  if (offer == null) {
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
    <PaywallScreen
      benefits={offer.benefits}
      defaultPlanId={offer.defaultPlanId}
      insets={insets}
      line={offer.line}
      plans={offer.plans}
      title={offer.title}
      onClose={goBack}
      onPrivacy={handleLegalText}
      onRestore={restorePurchase}
      onSubscribe={handleSubscribe}
      onTerms={handleLegalText}
    />
  )
}
