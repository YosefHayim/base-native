import copy from '@/copy/video-feed.json'
import { ComponentPage } from '@/docs/component-page'
import { videoFeedPlayground } from '@/docs/playgrounds/video-feed'
import { VideoFeedPreview } from '@/pages/video-feed-preview'
import { VideoFeedShowcase } from '@/pages/video-feed-showcase'

export function VideoFeedPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={videoFeedPlayground}
      previewPath="/preview/video-feed"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<VideoFeedShowcase />}
      title={copy.title}
    >
      <VideoFeedPreview />
    </ComponentPage>
  )
}
