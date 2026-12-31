// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/code-block.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { codeBlockPlayground } from '@/docs/playgrounds/words-and-labels/code-block'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { CodeBlockExamples } from '@/examples/words-and-labels/code-block-examples'
import { CodeBlockShowcase } from '@/examples/words-and-labels/code-block-showcase'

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
