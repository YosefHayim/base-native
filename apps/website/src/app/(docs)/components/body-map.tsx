// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { BodyMapExamples } from '@/components/choices/body-map/examples'
import { bodyMapPlayground } from '@/components/choices/body-map/playground'
import { BodyMapShowcase } from '@/components/choices/body-map/showcase'
import copy from '@/components/choices/body-map/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
