import copy from '@/copy/audio-player.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { audioPlayerPlayground } from '@/docs/playgrounds/audio-player'
import { AudioPlayerPreview } from '@/pages/audio-player-preview'
import { AudioPlayerShowcase } from '@/pages/audio-player-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/audio-player',
    copy.description,
  )
}

export default function AudioPlayerPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={audioPlayerPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<AudioPlayerShowcase />}
      title={copy.title}
    >
      <AudioPlayerPreview />
    </ComponentPage>
  )
}
