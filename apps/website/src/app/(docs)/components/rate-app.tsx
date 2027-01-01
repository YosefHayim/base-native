// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { RateAppExamples } from '@/components/feedback/rate-app/examples'
import { rateAppPlayground } from '@/components/feedback/rate-app/playground'
import { RateAppShowcase } from '@/components/feedback/rate-app/showcase'
import copy from '@/components/feedback/rate-app/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/rate-app',
    copy.description,
  )
}

export default function RateAppPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={rateAppPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<RateAppShowcase />}
      title={copy.title}
    >
      <RateAppExamples />
    </ComponentPage>
  )
}
