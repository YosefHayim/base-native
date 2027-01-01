// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { VideoPlayerExamples } from '@/components/media/video-player/examples'
import { videoPlayerPlayground } from '@/components/media/video-player/playground'
import { VideoPlayerShowcase } from '@/components/media/video-player/showcase'
import copy from '@/components/media/video-player/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
