// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/weighing-scale.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { weighingScalePlayground } from '@/docs/playgrounds/play/weighing-scale'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { WeighingScaleExamples } from '@/examples/play/weighing-scale-examples'
import { WeighingScaleShowcase } from '@/examples/play/weighing-scale-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/weighing-scale',
    copy.description,
  )
}

export default function WeighingScalePage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={weighingScalePlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<WeighingScaleShowcase />}
      title={copy.title}
    >
      <WeighingScaleExamples />
    </ComponentPage>
  )
}
