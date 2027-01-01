// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { WeighingScaleExamples } from '@/components/play/weighing-scale/examples'
import { weighingScalePlayground } from '@/components/play/weighing-scale/playground'
import { WeighingScaleShowcase } from '@/components/play/weighing-scale/showcase'
import copy from '@/components/play/weighing-scale/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
