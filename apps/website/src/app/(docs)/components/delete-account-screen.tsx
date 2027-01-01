import copy from '@/copy/delete-account-screen.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { describeWords } from '@/docs/component-page/screen-words'
import { deleteAccountScreenPlayground } from '@/docs/playgrounds/screens/delete-account-screen'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { SettingsPhone } from '@/docs/stages/settings-phone'
import { DeleteAccountScreenExamples } from '@/examples/screens/delete-account-screen-examples'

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
