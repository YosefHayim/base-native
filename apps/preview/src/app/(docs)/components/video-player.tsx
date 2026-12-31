// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/video-player.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { videoPlayerPlayground } from '@/docs/playgrounds/media/video-player'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { VideoPlayerExamples } from '@/examples/media/video-player-examples'
import { VideoPlayerShowcase } from '@/examples/media/video-player-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/video-player',
    copy.description,
  )
}

export default function VideoPlayerPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={videoPlayerPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<VideoPlayerShowcase />}
      title={copy.title}
    >
      <VideoPlayerExamples />
    </ComponentPage>
  )
}
