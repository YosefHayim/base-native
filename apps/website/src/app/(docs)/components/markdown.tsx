// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { MarkdownExamples } from '@/components/words-and-labels/markdown/examples'
import { markdownPlayground } from '@/components/words-and-labels/markdown/playground'
import { MarkdownShowcase } from '@/components/words-and-labels/markdown/showcase'
import copy from '@/components/words-and-labels/markdown/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
