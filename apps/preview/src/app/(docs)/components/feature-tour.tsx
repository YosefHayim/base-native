// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/feature-tour.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { featureTourPlayground } from '@/docs/playgrounds/overlays/feature-tour'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { FeatureTourExamples } from '@/examples/overlays/feature-tour-examples'
import { FeatureTourShowcase } from '@/examples/overlays/feature-tour-showcase'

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
