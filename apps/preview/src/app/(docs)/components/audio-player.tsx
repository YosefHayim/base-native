// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/audio-player.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { audioPlayerPlayground } from '@/docs/playgrounds/media/audio-player'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { AudioPlayerExamples } from '@/examples/media/audio-player-examples'
import { AudioPlayerShowcase } from '@/examples/media/audio-player-showcase'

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
