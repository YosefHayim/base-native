import { DeleteAccountScreenExamples } from '@/components/screens/delete-account-screen/examples'
import { deleteAccountScreenPlayground } from '@/components/screens/delete-account-screen/playground'
import copy from '@/components/screens/delete-account-screen/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { describeWords } from '@/docs/component-page/screen-words'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { SettingsPhone } from '@/docs/stages/settings-phone'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/delete-account-screen',
    copy.description,
  )
}

export default function DeleteAccountScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={deleteAccountScreenPlayground}
      reference={{
        apiRows: [
          ...copy.api,
          ...describeWords('DeleteAccountWords', copy.words),
        ],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<SettingsPhone startsAt="delete-account" />}
      title={copy.title}
    >
      <DeleteAccountScreenExamples />
    </ComponentPage>
  )
}
