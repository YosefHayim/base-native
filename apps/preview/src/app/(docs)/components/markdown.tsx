import copy from '@/copy/markdown.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { markdownPlayground } from '@/docs/playgrounds/markdown'
import { MarkdownExamples } from '@/pages/markdown-examples'
import { MarkdownShowcase } from '@/pages/markdown-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/markdown',
    copy.description,
  )
}

export default function MarkdownPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={markdownPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<MarkdownShowcase />}
      title={copy.title}
    >
      <MarkdownExamples />
    </ComponentPage>
  )
}
