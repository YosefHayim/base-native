import copy from '@/copy/ask-permission-screen.json'
import { AccountPhone } from '@/docs/account-phone'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { askPermissionScreenPlayground } from '@/docs/playgrounds/ask-permission-screen'
import { describeWords } from '@/docs/screen-words'
import { AskPermissionScreenExamples } from '@/pages/ask-permission-screen-examples'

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
