// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { AudioPlayerExamples } from '@/components/media/audio-player/examples'
import { audioPlayerPlayground } from '@/components/media/audio-player/playground'
import { AudioPlayerShowcase } from '@/components/media/audio-player/showcase'
import copy from '@/components/media/audio-player/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
      <AudioPlayerExamples />
    </ComponentPage>
  )
}
