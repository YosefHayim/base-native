import copy from '@/copy/phone-field.json'
import { ComponentPage } from '@/docs/component-page'
import { phoneFieldPlayground } from '@/docs/playgrounds/phone-field'
import { PhoneFieldPreview } from '@/pages/phone-field-preview'
import { PhoneFieldShowcase } from '@/pages/phone-field-showcase'

export function PhoneFieldPage() {
  return (
    <ComponentPage
      answers={copy.answers}
      description={copy.description}
      playground={phoneFieldPlayground}
      previewPath="/preview/phone-field"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<PhoneFieldShowcase />}
      title={copy.title}
    >
      <PhoneFieldPreview />
    </ComponentPage>
  )
}
