import copy from '@/copy/video-player.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { videoPlayerPlayground } from '@/docs/playgrounds/video-player'
import { VideoPlayerExamples } from '@/pages/video-player-examples'
import { VideoPlayerShowcase } from '@/pages/video-player-showcase'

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
