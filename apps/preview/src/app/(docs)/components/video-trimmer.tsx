// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/video-trimmer.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { videoTrimmerPlayground } from '@/docs/playgrounds/media/video-trimmer'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { VideoTrimmerExamples } from '@/examples/media/video-trimmer-examples'
import { VideoTrimmerShowcase } from '@/examples/media/video-trimmer-showcase'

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
