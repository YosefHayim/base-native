import copy from '@/copy/delete-account-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { deleteAccountScreenPlayground } from '@/docs/playgrounds/delete-account-screen'
import { describeWords } from '@/docs/screen-words'
import { SettingsPhone } from '@/docs/settings-phone'
import { DeleteAccountScreenExamples } from '@/pages/delete-account-screen-examples'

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
