// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/rate-app.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { rateAppPlayground } from '@/docs/playgrounds/feedback/rate-app'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { RateAppExamples } from '@/examples/feedback/rate-app-examples'
import { RateAppShowcase } from '@/examples/feedback/rate-app-showcase'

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
