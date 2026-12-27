import copy from '@/copy/folded-paper.json'
import { ComponentPage } from '@/docs/component-page'
import { FoldedPaperPreview } from '@/pages/folded-paper-preview'
import { FoldedPaperShowcase } from '@/pages/folded-paper-showcase'

export function FoldedPaperPage() {
  return (
    <ComponentPage
      description={copy.description}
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
