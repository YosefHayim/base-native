import copy from '@/copy/tape-measure.json'
import { ComponentPage } from '@/docs/component-page'
import { tapeMeasurePlayground } from '@/docs/playgrounds/tape-measure'
import { TapeMeasurePreview } from '@/pages/tape-measure-preview'
import { TapeMeasureShowcase } from '@/pages/tape-measure-showcase'

export function TapeMeasurePage() {
  return (
    <ComponentPage
      answers={copy.answers}
      description={copy.description}
      playground={tapeMeasurePlayground}
      previewPath="/preview/tape-measure"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<TapeMeasureShowcase />}
      title={copy.title}
    >
      <TapeMeasurePreview />
    </ComponentPage>
  )
}
