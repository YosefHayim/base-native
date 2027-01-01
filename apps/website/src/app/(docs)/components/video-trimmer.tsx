// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { VideoTrimmerExamples } from '@/components/media/video-trimmer/examples'
import { videoTrimmerPlayground } from '@/components/media/video-trimmer/playground'
import { VideoTrimmerShowcase } from '@/components/media/video-trimmer/showcase'
import copy from '@/components/media/video-trimmer/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
