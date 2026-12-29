import copy from '@/copy/editable-text.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { editableTextPlayground } from '@/docs/playgrounds/editable-text'
import { EditableTextExamples } from '@/pages/editable-text-examples'
import { EditableTextShowcase } from '@/pages/editable-text-showcase'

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
