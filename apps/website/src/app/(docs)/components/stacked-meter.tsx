// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { StackedMeterExamples } from '@/components/charts/stacked-meter/examples'
import { stackedMeterPlayground } from '@/components/charts/stacked-meter/playground'
import { StackedMeterShowcase } from '@/components/charts/stacked-meter/showcase'
import copy from '@/components/charts/stacked-meter/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
