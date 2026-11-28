import copy from '@/copy/textarea.json'
import { ComponentPage } from '@/docs/component-page'
import { TextareaPreview } from '@/pages/textarea-preview'

export function TextareaPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/textarea"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <TextareaPreview />
    </ComponentPage>
  )
}
