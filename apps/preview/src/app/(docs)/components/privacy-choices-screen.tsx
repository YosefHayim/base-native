import copy from '@/copy/privacy-choices-screen.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { describeWords } from '@/docs/component-page/screen-words'
import { privacyChoicesScreenPlayground } from '@/docs/playgrounds/screens/privacy-choices-screen'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { AccountPhone } from '@/docs/stages/account-phone'
import { PrivacyChoicesScreenExamples } from '@/examples/screens/privacy-choices-screen-examples'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/privacy-choices-screen',
    copy.description,
  )
}

export default function PrivacyChoicesScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={privacyChoicesScreenPlayground}
      reference={{
        apiRows: [
          ...copy.api,
          ...describeWords('PrivacyChoicesWords', copy.words),
        ],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<AccountPhone startsAt="privacy" />}
      title={copy.title}
    >
      <PrivacyChoicesScreenExamples />
    </ComponentPage>
  )
}
