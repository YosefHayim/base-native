// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/phone-field.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { phoneFieldPlayground } from '@/docs/playgrounds/fields/phone-field'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { PhoneFieldExamples } from '@/examples/fields/phone-field-examples'
import { PhoneFieldShowcase } from '@/examples/fields/phone-field-showcase'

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
