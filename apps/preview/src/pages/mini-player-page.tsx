import copy from '@/copy/mini-player.json'
import { ComponentPage } from '@/docs/component-page'
import { miniPlayerPlayground } from '@/docs/playgrounds/mini-player'
import { MiniPlayerPreview } from '@/pages/mini-player-preview'
import { MiniPlayerShowcase } from '@/pages/mini-player-showcase'

export function MiniPlayerPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={miniPlayerPlayground}
      previewPath="/preview/mini-player"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<MiniPlayerShowcase />}
      title={copy.title}
    >
      <MiniPlayerPreview />
    </ComponentPage>
  )
}
