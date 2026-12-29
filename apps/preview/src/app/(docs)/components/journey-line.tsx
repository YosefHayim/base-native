import copy from '@/copy/journey-line.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { journeyLinePlayground } from '@/docs/playgrounds/journey-line'
import { JourneyLineExamples } from '@/pages/journey-line-examples'
import { JourneyLineShowcase } from '@/pages/journey-line-showcase'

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
