import copy from '@/copy/two-factor-screen.json'
import { AccountPhone } from '@/docs/account-phone'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { twoFactorScreenPlayground } from '@/docs/playgrounds/two-factor-screen'
import { describeWords } from '@/docs/screen-words'
import { TwoFactorScreenExamples } from '@/pages/two-factor-screen-examples'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/two-factor-screen',
    copy.description,
  )
}

export default function TwoFactorScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={twoFactorScreenPlayground}
      reference={{
        apiRows: [...copy.api, ...describeWords('TwoFactorWords', copy.words)],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<AccountPhone startsAt="two-factor" />}
      title={copy.title}
    >
      <TwoFactorScreenExamples />
    </ComponentPage>
  )
}
