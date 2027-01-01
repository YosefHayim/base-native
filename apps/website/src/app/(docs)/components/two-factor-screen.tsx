import { TwoFactorScreenExamples } from '@/components/screens/two-factor-screen/examples'
import { twoFactorScreenPlayground } from '@/components/screens/two-factor-screen/playground'
import copy from '@/components/screens/two-factor-screen/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { describeWords } from '@/docs/component-page/screen-words'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { AccountPhone } from '@/docs/stages/account-phone'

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
