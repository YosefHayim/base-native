// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { FoldedPaperExamples } from '@/components/ai/folded-paper/examples'
import { foldedPaperPlayground } from '@/components/ai/folded-paper/playground'
import { FoldedPaperShowcase } from '@/components/ai/folded-paper/showcase'
import copy from '@/components/ai/folded-paper/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
