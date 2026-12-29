import copy from '@/copy/radio-group.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { radioGroupPlayground } from '@/docs/playgrounds/radio-group'
import { RadioGroupPreview } from '@/pages/radio-group-preview'
import { RadioGroupShowcase } from '@/pages/radio-group-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/radio-group',
    copy.description,
  )
}

export default function RadioGroupPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={radioGroupPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<RadioGroupShowcase />}
      title={copy.title}
    >
      <RadioGroupPreview />
    </ComponentPage>
  )
}
