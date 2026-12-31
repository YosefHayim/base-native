// Written by `pnpm --filter preview facts`. Take this line out to change the page by hand.
import copy from '@/copy/camera-capture.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { cameraCapturePlayground } from '@/docs/playgrounds/media/camera-capture'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { CameraCaptureExamples } from '@/examples/media/camera-capture-examples'
import { CameraCaptureShowcase } from '@/examples/media/camera-capture-showcase'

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
