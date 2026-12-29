import copy from '@/copy/feature-tour.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { featureTourPlayground } from '@/docs/playgrounds/feature-tour'
import { FeatureTourExamples } from '@/pages/feature-tour-examples'
import { FeatureTourShowcase } from '@/pages/feature-tour-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/feature-tour',
    copy.description,
  )
}

export default function FeatureTourPage() {
  return (
    <ComponentPage
      answers={copy.answers}
      description={copy.description}
      playground={featureTourPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<FeatureTourShowcase />}
      title={copy.title}
    >
      <FeatureTourExamples />
    </ComponentPage>
  )
}
