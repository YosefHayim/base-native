import { LegalScreen } from 'base-native/legal-screen'
import { ScreenButton } from 'base-native/screen-button'
import { ScreenFrame } from 'base-native/screen-frame'
import { useState } from 'react'

import legalCopy from '@/copy/legal-screen.json'
import copy from '@/copy/paywall-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { waitLikeANetwork } from '@/docs/example-app'
import { ScreenPhone } from '@/docs/screen-phone'
import { describeWords } from '@/docs/screen-words'

import { ExamplePaywall, PaywallScreenPreview } from './paywall-screen-preview'

type OpenScreen = 'paywall' | 'terms' | 'privacy' | 'paid'

export function PaywallScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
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
      <ScreenFrame
        footer={<ScreenButton label={copy.startOver} onPress={showPaywall} />}
        line={copy.paidLine}
        title={copy.paidTitle}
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
