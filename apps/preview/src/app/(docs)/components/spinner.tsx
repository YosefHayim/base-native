import copy from '@/copy/spinner.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { spinnerPlayground } from '@/docs/playgrounds/spinner'
import { SpinnerExamples } from '@/pages/spinner-examples'
import { SpinnerShowcase } from '@/pages/spinner-showcase'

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
      showcase={<SpinnerShowcase />}
      description={copy.description}
      playground={spinnerPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <SpinnerExamples />
    </ComponentPage>
  )
}
