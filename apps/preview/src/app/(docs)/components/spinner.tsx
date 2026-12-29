import copy from '@/copy/spinner.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { spinnerPlayground } from '@/docs/playgrounds/feedback/spinner'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { SpinnerExamples } from '@/examples/feedback/spinner-examples'
import { SpinnerShowcase } from '@/examples/feedback/spinner-showcase'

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
