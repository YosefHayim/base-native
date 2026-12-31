// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/video-feed.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { videoFeedPlayground } from '@/docs/playgrounds/media/video-feed'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { VideoFeedExamples } from '@/examples/media/video-feed-examples'
import { VideoFeedShowcase } from '@/examples/media/video-feed-showcase'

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
