import copy from '@/copy/textarea.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { TextareaPreview } from '@/pages/textarea-preview'

export function TextareaPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/textarea"
      reference={{
        apiRows: copy.api,
        apiTitle: en.referenceApi,
        codeSample: copy.codeSample,
        codeTitle: en.referenceCode,
        installCommand: copy.installCommand,
        installTitle: en.referenceInstall,
        manualImport: copy.manualImport,
        manualLead: en.referenceManual,
      }}
      title={copy.title}
    >
      <TextareaPreview />
    </ComponentPage>
  )
}
