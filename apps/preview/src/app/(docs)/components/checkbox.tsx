import copy from '@/copy/checkbox.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { checkboxPlayground } from '@/docs/playgrounds/checkbox'
import { CheckboxExamples } from '@/pages/checkbox-examples'
import { CheckboxShowcase } from '@/pages/checkbox-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/checkbox',
    copy.description,
  )
}

export default function CheckboxPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={checkboxPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<CheckboxShowcase />}
      title={copy.title}
    >
      <CheckboxExamples />
    </ComponentPage>
  )
}
