import copy from '@/copy/video-feed.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { videoFeedPlayground } from '@/docs/playgrounds/video-feed'
import { VideoFeedExamples } from '@/pages/video-feed-examples'
import { VideoFeedShowcase } from '@/pages/video-feed-showcase'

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
