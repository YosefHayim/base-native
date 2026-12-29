import copy from '@/copy/shutter-wheel.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { shutterWheelPlayground } from '@/docs/playgrounds/shutter-wheel'
import { ShutterWheelPreview } from '@/pages/shutter-wheel-preview'
import { ShutterWheelShowcase } from '@/pages/shutter-wheel-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/shutter-wheel',
    copy.description,
  )
}

export default function ShutterWheelPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={shutterWheelPlayground}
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
