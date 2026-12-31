// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/body-map.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { bodyMapPlayground } from '@/docs/playgrounds/choices/body-map'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { BodyMapExamples } from '@/examples/choices/body-map-examples'
import { BodyMapShowcase } from '@/examples/choices/body-map-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/body-map',
    copy.description,
  )
}

export default function BodyMapPage() {
  return (
    <ComponentPage
      answers={copy.answers}
      description={copy.description}
      playground={bodyMapPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<BodyMapShowcase />}
      title={copy.title}
    >
      <BodyMapExamples />
    </ComponentPage>
  )
}
