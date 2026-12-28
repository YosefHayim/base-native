import copy from '@/copy/departure-board.json'
import { ComponentPage } from '@/docs/component-page'
import { departureBoardPlayground } from '@/docs/playgrounds/departure-board'
import { DepartureBoardPreview } from '@/pages/departure-board-preview'
import { DepartureBoardShowcase } from '@/pages/departure-board-showcase'

export function DepartureBoardPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={departureBoardPlayground}
      previewPath="/preview/departure-board"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<DepartureBoardShowcase />}
      title={copy.title}
    >
      <DepartureBoardPreview />
    </ComponentPage>
  )
}
