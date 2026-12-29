import copy from '@/copy/cascade-picker.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { cascadePickerPlayground } from '@/docs/playgrounds/cascade-picker'
import { CascadePickerExamples } from '@/pages/cascade-picker-examples'
import { CascadePickerShowcase } from '@/pages/cascade-picker-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/cascade-picker',
    copy.description,
  )
}

export default function CascadePickerPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={cascadePickerPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<CascadePickerShowcase />}
      title={copy.title}
    >
      <CascadePickerExamples />
    </ComponentPage>
  )
}
