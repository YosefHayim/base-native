// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { PhoneFieldExamples } from '@/components/fields/phone-field/examples'
import { phoneFieldPlayground } from '@/components/fields/phone-field/playground'
import { PhoneFieldShowcase } from '@/components/fields/phone-field/showcase'
import copy from '@/components/fields/phone-field/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
