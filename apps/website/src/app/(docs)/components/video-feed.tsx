// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { VideoFeedExamples } from '@/components/media/video-feed/examples'
import { videoFeedPlayground } from '@/components/media/video-feed/playground'
import { VideoFeedShowcase } from '@/components/media/video-feed/showcase'
import copy from '@/components/media/video-feed/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/video-feed',
    copy.description,
  )
}

export default function VideoFeedPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={videoFeedPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<VideoFeedShowcase />}
      title={copy.title}
    >
      <VideoFeedExamples />
    </ComponentPage>
  )
}
