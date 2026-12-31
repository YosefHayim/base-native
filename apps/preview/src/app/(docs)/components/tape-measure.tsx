// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/tape-measure.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { tapeMeasurePlayground } from '@/docs/playgrounds/sliders/tape-measure'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { TapeMeasureExamples } from '@/examples/sliders/tape-measure-examples'
import { TapeMeasureShowcase } from '@/examples/sliders/tape-measure-showcase'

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
