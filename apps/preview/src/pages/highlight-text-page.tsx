import copy from '@/copy/highlight-text.json'
import { ComponentPage } from '@/docs/component-page'
import { HighlightTextPreview } from '@/pages/highlight-text-preview'
import { HighlightTextShowcase } from '@/pages/highlight-text-showcase'

export function HighlightTextPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/highlight-text"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<HighlightTextShowcase />}
      title={copy.title}
    >
      <HighlightTextPreview />
    </ComponentPage>
  )
}
