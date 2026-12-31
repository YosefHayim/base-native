// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/stacked-meter.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { stackedMeterPlayground } from '@/docs/playgrounds/charts/stacked-meter'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { StackedMeterExamples } from '@/examples/charts/stacked-meter-examples'
import { StackedMeterShowcase } from '@/examples/charts/stacked-meter-showcase'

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
