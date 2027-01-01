// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { ShutterWheelExamples } from '@/components/dates-and-times/shutter-wheel/examples'
import { shutterWheelPlayground } from '@/components/dates-and-times/shutter-wheel/playground'
import { ShutterWheelShowcase } from '@/components/dates-and-times/shutter-wheel/showcase'
import copy from '@/components/dates-and-times/shutter-wheel/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
