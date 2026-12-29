import copy from '@/copy/unlock-screen.json'
import { AccountPhone } from '@/docs/account-phone'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { unlockScreenPlayground } from '@/docs/playgrounds/unlock-screen'
import { describeWords } from '@/docs/screen-words'
import { UnlockScreenExamples } from '@/pages/unlock-screen-examples'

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
