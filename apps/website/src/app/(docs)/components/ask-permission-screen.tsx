import { AskPermissionScreenExamples } from '@/components/screens/ask-permission-screen/examples'
import { askPermissionScreenPlayground } from '@/components/screens/ask-permission-screen/playground'
import copy from '@/components/screens/ask-permission-screen/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { describeWords } from '@/docs/component-page/screen-words'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { AccountPhone } from '@/docs/stages/account-phone'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/ask-permission-screen',
    copy.description,
  )
}

export default function AskPermissionScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={askPermissionScreenPlayground}
      reference={{
        apiRows: [
          ...copy.api,
          ...describeWords('AskPermissionWords', copy.words),
        ],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<AccountPhone startsAt="notifications" />}
      title={copy.title}
    >
      <AskPermissionScreenExamples />
    </ComponentPage>
  )
}
