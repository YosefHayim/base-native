import copy from '@/copy/editable-text.json'
import { ComponentPage } from '@/docs/component-page'
import { editableTextPlayground } from '@/docs/playgrounds/editable-text'
import { EditableTextPreview } from '@/pages/editable-text-preview'
import { EditableTextShowcase } from '@/pages/editable-text-showcase'

export function EditableTextPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={editableTextPlayground}
      previewPath="/preview/editable-text"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<EditableTextShowcase />}
      title={copy.title}
    >
      <EditableTextPreview />
    </ComponentPage>
  )
}
