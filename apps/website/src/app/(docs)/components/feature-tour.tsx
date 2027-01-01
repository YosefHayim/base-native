// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { FeatureTourExamples } from '@/components/overlays/feature-tour/examples'
import { featureTourPlayground } from '@/components/overlays/feature-tour/playground'
import { FeatureTourShowcase } from '@/components/overlays/feature-tour/showcase'
import copy from '@/components/overlays/feature-tour/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
