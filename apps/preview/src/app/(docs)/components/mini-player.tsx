import copy from '@/copy/mini-player.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { miniPlayerPlayground } from '@/docs/playgrounds/mini-player'
import { MiniPlayerPreview } from '@/pages/mini-player-preview'
import { MiniPlayerShowcase } from '@/pages/mini-player-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/mini-player',
    copy.description,
  )
}

export default function MiniPlayerPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={miniPlayerPlayground}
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
