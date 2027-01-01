// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { TapeMeasureExamples } from '@/components/sliders/tape-measure/examples'
import { tapeMeasurePlayground } from '@/components/sliders/tape-measure/playground'
import { TapeMeasureShowcase } from '@/components/sliders/tape-measure/showcase'
import copy from '@/components/sliders/tape-measure/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/tape-measure',
    copy.description,
  )
}

export default function TapeMeasurePage() {
  return (
    <ComponentPage
      answers={copy.answers}
      description={copy.description}
      playground={tapeMeasurePlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<TapeMeasureShowcase />}
      title={copy.title}
    >
      <TapeMeasureExamples />
    </ComponentPage>
  )
}
