// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { MarkerExamples } from '@/components/words-and-labels/marker/examples'
import { markerPlayground } from '@/components/words-and-labels/marker/playground'
import { MarkerShowcase } from '@/components/words-and-labels/marker/showcase'
import copy from '@/components/words-and-labels/marker/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/marker',
    copy.description,
  )
}

export default function MarkerPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={markerPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<MarkerShowcase />}
      title={copy.title}
    >
      <MarkerExamples />
    </ComponentPage>
  )
}
