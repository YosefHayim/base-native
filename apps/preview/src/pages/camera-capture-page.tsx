import copy from '@/copy/camera-capture.json'
import { ComponentPage } from '@/docs/component-page'
import { cameraCapturePlayground } from '@/docs/playgrounds/camera-capture'
import { CameraCapturePreview } from '@/pages/camera-capture-preview'
import { CameraCaptureShowcase } from '@/pages/camera-capture-showcase'

export function CameraCapturePage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={cameraCapturePlayground}
      previewPath="/preview/camera-capture"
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
