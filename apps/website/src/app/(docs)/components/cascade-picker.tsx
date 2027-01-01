// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { CascadePickerExamples } from '@/components/choices/cascade-picker/examples'
import { cascadePickerPlayground } from '@/components/choices/cascade-picker/playground'
import { CascadePickerShowcase } from '@/components/choices/cascade-picker/showcase'
import copy from '@/components/choices/cascade-picker/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
