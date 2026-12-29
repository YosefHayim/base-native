import copy from '@/copy/shutter-wheel.json'
import { ComponentPage } from '@/docs/component-page'
import { shutterWheelPlayground } from '@/docs/playgrounds/shutter-wheel'
import { ShutterWheelPreview } from '@/pages/shutter-wheel-preview'
import { ShutterWheelShowcase } from '@/pages/shutter-wheel-showcase'

export function ShutterWheelPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={shutterWheelPlayground}
      previewPath="/preview/shutter-wheel"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ShutterWheelShowcase />}
      title={copy.title}
    >
      <ShutterWheelPreview />
    </ComponentPage>
  )
}
