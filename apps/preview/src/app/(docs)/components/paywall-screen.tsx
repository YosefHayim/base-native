import copy from '@/copy/paywall-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { paywallScreenPlayground } from '@/docs/playgrounds/paywall-screen'
import { describeWords } from '@/docs/screen-words'
import { SettingsPhone } from '@/docs/settings-phone'
import { PaywallScreenExamples } from '@/pages/paywall-screen-examples'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/paywall-screen',
    copy.description,
  )
}

export default function PaywallScreenPage() {
  return (
    <ComponentPage
      answers={copy.answers}
      description={copy.description}
      playground={paywallScreenPlayground}
      reference={{
        apiRows: [...copy.api, ...describeWords('PaywallWords', copy.words)],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<SettingsPhone startsAt="paywall" />}
      title={copy.title}
    >
      <PaywallScreenExamples />
    </ComponentPage>
  )
}
