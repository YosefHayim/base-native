import copy from '@/copy/video-player.json'
import { ComponentPage } from '@/docs/component-page'
import { videoPlayerPlayground } from '@/docs/playgrounds/video-player'
import { VideoPlayerPreview } from '@/pages/video-player-preview'
import { VideoPlayerShowcase } from '@/pages/video-player-showcase'

export function VideoPlayerPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={videoPlayerPlayground}
      previewPath="/preview/video-player"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<VideoPlayerShowcase />}
      title={copy.title}
    >
      <VideoPlayerPreview />
    </ComponentPage>
  )
}
