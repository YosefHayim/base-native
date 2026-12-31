// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/markdown.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { markdownPlayground } from '@/docs/playgrounds/words-and-labels/markdown'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { MarkdownExamples } from '@/examples/words-and-labels/markdown-examples'
import { MarkdownShowcase } from '@/examples/words-and-labels/markdown-showcase'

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
