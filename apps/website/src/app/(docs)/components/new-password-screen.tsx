import { NewPasswordScreenExamples } from '@/components/screens/new-password-screen/examples'
import { newPasswordScreenPlayground } from '@/components/screens/new-password-screen/playground'
import copy from '@/components/screens/new-password-screen/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { describeWords } from '@/docs/component-page/screen-words'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { AccountPhone } from '@/docs/stages/account-phone'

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
