import copy from '@/copy/code-block.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { CodeBlockPreview } from '@/pages/code-block-preview'

export function CodeBlockPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/code-block"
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
      <CodeBlockPreview />
    </ComponentPage>
  )
}
