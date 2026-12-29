import copy from '@/copy/new-password-screen.json'
import { AccountPhone } from '@/docs/account-phone'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { newPasswordScreenPlayground } from '@/docs/playgrounds/new-password-screen'
import { describeWords } from '@/docs/screen-words'
import { NewPasswordScreenExamples } from '@/pages/new-password-screen-examples'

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
