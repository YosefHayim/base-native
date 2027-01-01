// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { DirectionExamples } from '@/components/design/direction/examples'
import { directionPlayground } from '@/components/design/direction/playground'
import { DirectionShowcase } from '@/components/design/direction/showcase'
import copy from '@/components/design/direction/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/direction',
    copy.description,
  )
}

export default function DirectionPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={directionPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<DirectionShowcase />}
      title={copy.title}
    >
      <DirectionExamples />
    </ComponentPage>
  )
}
