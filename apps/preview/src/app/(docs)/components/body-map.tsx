import copy from '@/copy/body-map.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { bodyMapPlayground } from '@/docs/playgrounds/body-map'
import { BodyMapExamples } from '@/pages/body-map-examples'
import { BodyMapShowcase } from '@/pages/body-map-showcase'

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
