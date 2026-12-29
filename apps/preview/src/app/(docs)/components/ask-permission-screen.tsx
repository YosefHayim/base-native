import copy from '@/copy/ask-permission-screen.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { describeWords } from '@/docs/component-page/screen-words'
import { askPermissionScreenPlayground } from '@/docs/playgrounds/screens/ask-permission-screen'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { AccountPhone } from '@/docs/stages/account-phone'
import { AskPermissionScreenExamples } from '@/examples/screens/ask-permission-screen-examples'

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
