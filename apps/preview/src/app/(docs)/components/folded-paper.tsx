import copy from '@/copy/folded-paper.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { foldedPaperPlayground } from '@/docs/playgrounds/folded-paper'
import { FoldedPaperExamples } from '@/pages/folded-paper-examples'
import { FoldedPaperShowcase } from '@/pages/folded-paper-showcase'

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
