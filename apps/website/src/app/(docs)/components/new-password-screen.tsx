import copy from '@/copy/new-password-screen.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { describeWords } from '@/docs/component-page/screen-words'
import { newPasswordScreenPlayground } from '@/docs/playgrounds/screens/new-password-screen'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { AccountPhone } from '@/docs/stages/account-phone'
import { NewPasswordScreenExamples } from '@/examples/screens/new-password-screen-examples'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/new-password-screen',
    copy.description,
  )
}

export default function NewPasswordScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={newPasswordScreenPlayground}
      reference={{
        apiRows: [
          ...copy.api,
          ...describeWords('NewPasswordWords', copy.words),
        ],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<AccountPhone startsAt="new-password" />}
      title={copy.title}
    >
      <NewPasswordScreenExamples />
    </ComponentPage>
  )
}
