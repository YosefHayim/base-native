import copy from '@/copy/paywall-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { paywallScreenPlayground } from '@/docs/playgrounds/paywall-screen'
import { describeWords } from '@/docs/screen-words'
import { SettingsPhone } from '@/docs/settings-phone'

import { PaywallScreenPreview } from './paywall-screen-preview'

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
      showcase={<SettingsPhone startsAt="paywall" />}
      title={copy.title}
    >
      <PaywallScreenPreview />
    </ComponentPage>
  )
}
