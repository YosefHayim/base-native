// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { SpinnerExamples } from '@/components/feedback/spinner/examples'
import { spinnerPlayground } from '@/components/feedback/spinner/playground'
import { SpinnerShowcase } from '@/components/feedback/spinner/showcase'
import copy from '@/components/feedback/spinner/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/spinner',
    copy.description,
  )
}

export default function SpinnerPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={spinnerPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<SpinnerShowcase />}
      title={copy.title}
    >
      <SpinnerExamples />
    </ComponentPage>
  )
}
