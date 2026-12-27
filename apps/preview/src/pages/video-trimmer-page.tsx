import copy from '@/copy/video-trimmer.json'
import { ComponentPage } from '@/docs/component-page'
import { VideoTrimmerPreview } from '@/pages/video-trimmer-preview'
import { VideoTrimmerShowcase } from '@/pages/video-trimmer-showcase'

export function VideoTrimmerPage() {
  return (
    <ComponentPage
      description={copy.description}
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
