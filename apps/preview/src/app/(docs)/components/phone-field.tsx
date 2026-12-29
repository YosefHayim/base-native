import copy from '@/copy/phone-field.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { phoneFieldPlayground } from '@/docs/playgrounds/phone-field'
import { PhoneFieldExamples } from '@/pages/phone-field-examples'
import { PhoneFieldShowcase } from '@/pages/phone-field-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/phone-field',
    copy.description,
  )
}

export default function PhoneFieldPage() {
  return (
    <ComponentPage
      answers={copy.answers}
      description={copy.description}
      playground={phoneFieldPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<PhoneFieldShowcase />}
      title={copy.title}
    >
      <PhoneFieldExamples />
    </ComponentPage>
  )
}
