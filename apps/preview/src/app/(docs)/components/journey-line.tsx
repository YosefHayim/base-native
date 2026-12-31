// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/journey-line.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { journeyLinePlayground } from '@/docs/playgrounds/maps-and-places/journey-line'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { JourneyLineExamples } from '@/examples/maps-and-places/journey-line-examples'
import { JourneyLineShowcase } from '@/examples/maps-and-places/journey-line-showcase'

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
