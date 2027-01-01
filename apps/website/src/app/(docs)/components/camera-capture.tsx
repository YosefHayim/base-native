// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { CameraCaptureExamples } from '@/components/media/camera-capture/examples'
import { cameraCapturePlayground } from '@/components/media/camera-capture/playground'
import { CameraCaptureShowcase } from '@/components/media/camera-capture/showcase'
import copy from '@/components/media/camera-capture/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/camera-capture',
    copy.description,
  )
}

export default function CameraCapturePage() {
  return (
    <ComponentPage
      askedQuestions={copy.askedQuestions}
      description={copy.description}
      playground={cameraCapturePlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<CameraCaptureShowcase />}
      title={copy.title}
    >
      <CameraCaptureExamples />
    </ComponentPage>
  )
}
