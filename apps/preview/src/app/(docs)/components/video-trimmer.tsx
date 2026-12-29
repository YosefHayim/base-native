import copy from '@/copy/video-trimmer.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { videoTrimmerPlayground } from '@/docs/playgrounds/video-trimmer'
import { VideoTrimmerExamples } from '@/pages/video-trimmer-examples'
import { VideoTrimmerShowcase } from '@/pages/video-trimmer-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/video-trimmer',
    copy.description,
  )
}

export default function VideoTrimmerPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={videoTrimmerPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<VideoTrimmerShowcase />}
      title={copy.title}
    >
      <VideoTrimmerExamples />
    </ComponentPage>
  )
}
