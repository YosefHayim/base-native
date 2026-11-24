import copy from '@/copy/video-player.json'
import { ComponentPage } from '@/docs/component-page'
import { VideoPlayerPreview } from '@/pages/video-player-preview'

export function VideoPlayerPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/video-player"
      title={copy.title}
    >
      <VideoPlayerPreview />
    </ComponentPage>
  )
}
