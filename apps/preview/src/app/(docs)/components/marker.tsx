// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/marker.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { markerPlayground } from '@/docs/playgrounds/words-and-labels/marker'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { MarkerExamples } from '@/examples/words-and-labels/marker-examples'
import { MarkerShowcase } from '@/examples/words-and-labels/marker-showcase'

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
