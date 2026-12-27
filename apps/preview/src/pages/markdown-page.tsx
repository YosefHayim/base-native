import copy from '@/copy/markdown.json'
import { ComponentPage } from '@/docs/component-page'
import { MarkdownPreview } from '@/pages/markdown-preview'
import { MarkdownShowcase } from '@/pages/markdown-showcase'

export function MarkdownPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/markdown"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<MarkdownShowcase />}
      title={copy.title}
    >
      <MarkdownPreview />
    </ComponentPage>
  )
}
