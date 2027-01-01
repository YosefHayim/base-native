// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { EditableTextExamples } from '@/components/fields/editable-text/examples'
import { editableTextPlayground } from '@/components/fields/editable-text/playground'
import { EditableTextShowcase } from '@/components/fields/editable-text/showcase'
import copy from '@/components/fields/editable-text/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/editable-text',
    copy.description,
  )
}

export default function EditableTextPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={editableTextPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<EditableTextShowcase />}
      title={copy.title}
    >
      <EditableTextExamples />
    </ComponentPage>
  )
}
