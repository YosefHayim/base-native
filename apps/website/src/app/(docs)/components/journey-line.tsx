// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { JourneyLineExamples } from '@/components/maps-and-places/journey-line/examples'
import { journeyLinePlayground } from '@/components/maps-and-places/journey-line/playground'
import { JourneyLineShowcase } from '@/components/maps-and-places/journey-line/showcase'
import copy from '@/components/maps-and-places/journey-line/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/journey-line',
    copy.description,
  )
}

export default function JourneyLinePage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={journeyLinePlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<JourneyLineShowcase />}
      title={copy.title}
    >
      <JourneyLineExamples />
    </ComponentPage>
  )
}
