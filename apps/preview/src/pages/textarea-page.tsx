import copy from '@/copy/textarea.json'
import { ComponentPage } from '@/docs/component-page'
import { TextareaPreview } from '@/pages/textarea-preview'
import { TextareaShowcase } from '@/pages/textarea-showcase'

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
      showcase={<TextareaShowcase />}
      title={copy.title}
    >
      <TextareaPreview />
    </ComponentPage>
  )
}
