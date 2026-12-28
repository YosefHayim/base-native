import copy from '@/copy/folded-paper.json'
import { ComponentPage } from '@/docs/component-page'
import { foldedPaperPlayground } from '@/docs/playgrounds/folded-paper'
import { FoldedPaperPreview } from '@/pages/folded-paper-preview'
import { FoldedPaperShowcase } from '@/pages/folded-paper-showcase'

export function FoldedPaperPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={foldedPaperPlayground}
      previewPath="/preview/folded-paper"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<FoldedPaperShowcase />}
      title={copy.title}
    >
      <FoldedPaperPreview />
    </ComponentPage>
  )
}
