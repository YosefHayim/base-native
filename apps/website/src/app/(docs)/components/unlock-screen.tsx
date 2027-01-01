import { UnlockScreenExamples } from '@/components/screens/unlock-screen/examples'
import { unlockScreenPlayground } from '@/components/screens/unlock-screen/playground'
import copy from '@/components/screens/unlock-screen/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { describeWords } from '@/docs/component-page/screen-words'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { AccountPhone } from '@/docs/stages/account-phone'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/unlock-screen',
    copy.description,
  )
}

export default function UnlockScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={unlockScreenPlayground}
      reference={{
        apiRows: [...copy.api, ...describeWords('UnlockWords', copy.words)],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<AccountPhone startsAt="unlock" />}
      title={copy.title}
    >
      <UnlockScreenExamples />
    </ComponentPage>
  )
}
