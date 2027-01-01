// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { IllustrationsExamples } from '@/components/illustrations/illustrations/examples'
import { illustrationsPlayground } from '@/components/illustrations/illustrations/playground'
import { IllustrationsShowcase } from '@/components/illustrations/illustrations/showcase'
import copy from '@/components/illustrations/illustrations/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/illustrations',
    copy.description,
  )
}

export default function IllustrationsPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={illustrationsPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<IllustrationsShowcase />}
      title={copy.title}
    >
      <IllustrationsExamples />
    </ComponentPage>
  )
}
