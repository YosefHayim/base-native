import copy from '@/copy/markdown.json'
import { ComponentPage } from '@/docs/component-page'
import { markdownPlayground } from '@/docs/playgrounds/markdown'
import { MarkdownPreview } from '@/pages/markdown-preview'
import { MarkdownShowcase } from '@/pages/markdown-showcase'

export function MarkdownPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={markdownPlayground}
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
