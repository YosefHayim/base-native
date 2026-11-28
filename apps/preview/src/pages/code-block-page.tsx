import copy from '@/copy/code-block.json'
import { ComponentPage } from '@/docs/component-page'
import { CodeBlockPreview } from '@/pages/code-block-preview'

export function CodeBlockPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/code-block"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <CodeBlockPreview />
    </ComponentPage>
  )
}
