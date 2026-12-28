import copy from '@/copy/video-trimmer.json'
import { ComponentPage } from '@/docs/component-page'
import { videoTrimmerPlayground } from '@/docs/playgrounds/video-trimmer'
import { VideoTrimmerPreview } from '@/pages/video-trimmer-preview'
import { VideoTrimmerShowcase } from '@/pages/video-trimmer-showcase'

export function VideoTrimmerPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={videoTrimmerPlayground}
      previewPath="/preview/video-trimmer"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<VideoTrimmerShowcase />}
      title={copy.title}
    >
      <VideoTrimmerPreview />
    </ComponentPage>
  )
}
