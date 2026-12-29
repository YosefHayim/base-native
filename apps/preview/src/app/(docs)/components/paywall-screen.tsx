import copy from '@/copy/paywall-screen.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { describeWords } from '@/docs/component-page/screen-words'
import { paywallScreenPlayground } from '@/docs/playgrounds/screens/paywall-screen'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { SettingsPhone } from '@/docs/stages/settings-phone'
import { PaywallScreenExamples } from '@/examples/screens/paywall-screen-examples'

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
