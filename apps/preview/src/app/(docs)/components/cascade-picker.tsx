// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/cascade-picker.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { cascadePickerPlayground } from '@/docs/playgrounds/choices/cascade-picker'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { CascadePickerExamples } from '@/examples/choices/cascade-picker-examples'
import { CascadePickerShowcase } from '@/examples/choices/cascade-picker-showcase'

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
