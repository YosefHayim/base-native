import copy from '@/copy/stacked-meter.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { stackedMeterPlayground } from '@/docs/playgrounds/stacked-meter'
import { StackedMeterExamples } from '@/pages/stacked-meter-examples'
import { StackedMeterShowcase } from '@/pages/stacked-meter-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/stacked-meter',
    copy.description,
  )
}

export default function StackedMeterPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={stackedMeterPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<StackedMeterShowcase />}
      title={copy.title}
    >
      <StackedMeterExamples />
    </ComponentPage>
  )
}
