// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { CodeBlockExamples } from '@/components/words-and-labels/code-block/examples'
import { codeBlockPlayground } from '@/components/words-and-labels/code-block/playground'
import { CodeBlockShowcase } from '@/components/words-and-labels/code-block/showcase'
import copy from '@/components/words-and-labels/code-block/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/code-block',
    copy.description,
  )
}

export default function CodeBlockPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={codeBlockPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<CodeBlockShowcase />}
      title={copy.title}
    >
      <CodeBlockExamples />
    </ComponentPage>
  )
}
