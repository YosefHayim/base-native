import copy from '@/copy/privacy-choices-screen.json'
import { AccountPhone } from '@/docs/account-phone'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { privacyChoicesScreenPlayground } from '@/docs/playgrounds/privacy-choices-screen'
import { describeWords } from '@/docs/screen-words'
import { PrivacyChoicesScreenExamples } from '@/pages/privacy-choices-screen-examples'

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
