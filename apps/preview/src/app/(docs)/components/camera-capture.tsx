import copy from '@/copy/camera-capture.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { cameraCapturePlayground } from '@/docs/playgrounds/camera-capture'
import { CameraCapturePreview } from '@/pages/camera-capture-preview'
import { CameraCaptureShowcase } from '@/pages/camera-capture-showcase'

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
      <CameraCapturePreview />
    </ComponentPage>
  )
}
