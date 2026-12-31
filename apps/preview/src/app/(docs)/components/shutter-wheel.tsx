// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/shutter-wheel.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { shutterWheelPlayground } from '@/docs/playgrounds/dates-and-times/shutter-wheel'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { ShutterWheelExamples } from '@/examples/dates-and-times/shutter-wheel-examples'
import { ShutterWheelShowcase } from '@/examples/dates-and-times/shutter-wheel-showcase'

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
      <ShutterWheelExamples />
    </ComponentPage>
  )
}
