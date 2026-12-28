import { useState } from 'react'
import { LegalScreen } from 'touchmade/legal-screen'
import { SuccessScreen } from 'touchmade/success-screen'

import legalCopy from '@/copy/legal-screen.json'
import copy from '@/copy/paywall-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { waitLikeANetwork } from '@/docs/example-app'
import { paywallScreenPlayground } from '@/docs/playgrounds/paywall-screen'
import { ScreenPhone } from '@/docs/screen-phone'
import { describeWords } from '@/docs/screen-words'

import { ExamplePaywall, PaywallScreenPreview } from './paywall-screen-preview'

type OpenScreen = 'paywall' | 'terms' | 'privacy' | 'paid'

export function PaywallScreenPage() {
  return (
    <ComponentPage
      answers={copy.answers}
      description={copy.description}
      playground={paywallScreenPlayground}
      previewPath="/preview/paywall-screen"
      reference={{
        apiRows: [...copy.api, ...describeWords('PaywallWords', copy.words)],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={
        <ScreenPhone hint={copy.hint}>
          <BuyingPlus />
        </ScreenPhone>
      }
      title={copy.title}
    >
      <PaywallScreenPreview />
    </ComponentPage>
  )
}

function BuyingPlus() {
  const [openScreen, setOpenScreen] = useState<OpenScreen>('paywall')

  function showPaywall() {
    setOpenScreen('paywall')
  }

  if (openScreen == 'terms' || openScreen == 'privacy') {
    return <LegalScreen {...legalCopy[openScreen]} onBack={showPaywall} />
  }

  if (openScreen == 'paid') {
    return (
      <SuccessScreen
        line={copy.paidLine}
        title={copy.paidTitle}
        words={{ done: copy.startOver }}
        onDone={showPaywall}
      />
    )
  }

  return (
    <ExamplePaywall
      onClose={undefined}
      onPrivacy={function openPrivacy() {
        setOpenScreen('privacy')
      }}
      onSubscribe={async function subscribe() {
        await waitLikeANetwork()
        setOpenScreen('paid')
      }}
      onTerms={function openTerms() {
        setOpenScreen('terms')
      }}
    />
  )
}
