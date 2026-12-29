import copy from '@/copy/code-block.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { codeBlockPlayground } from '@/docs/playgrounds/code-block'
import { CodeBlockExamples } from '@/pages/code-block-examples'
import { CodeBlockShowcase } from '@/pages/code-block-showcase'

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
