// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/folded-paper.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { foldedPaperPlayground } from '@/docs/playgrounds/ai/folded-paper'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { FoldedPaperExamples } from '@/examples/ai/folded-paper-examples'
import { FoldedPaperShowcase } from '@/examples/ai/folded-paper-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/folded-paper',
    copy.description,
  )
}

export default function FoldedPaperPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={foldedPaperPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<FoldedPaperShowcase />}
      title={copy.title}
    >
      <FoldedPaperExamples />
    </ComponentPage>
  )
}
