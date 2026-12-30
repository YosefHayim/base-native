// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/editable-text.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { editableTextPlayground } from '@/docs/playgrounds/fields/editable-text'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { EditableTextExamples } from '@/examples/fields/editable-text-examples'
import { EditableTextShowcase } from '@/examples/fields/editable-text-showcase'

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
