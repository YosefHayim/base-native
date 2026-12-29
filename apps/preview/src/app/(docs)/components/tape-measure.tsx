import copy from '@/copy/tape-measure.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { tapeMeasurePlayground } from '@/docs/playgrounds/tape-measure'
import { TapeMeasureExamples } from '@/pages/tape-measure-examples'
import { TapeMeasureShowcase } from '@/pages/tape-measure-showcase'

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
