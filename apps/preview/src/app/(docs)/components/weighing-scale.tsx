import copy from '@/copy/weighing-scale.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { weighingScalePlayground } from '@/docs/playgrounds/weighing-scale'
import { WeighingScalePreview } from '@/pages/weighing-scale-preview'
import { WeighingScaleShowcase } from '@/pages/weighing-scale-showcase'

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
      <WeighingScalePreview />
    </ComponentPage>
  )
}
