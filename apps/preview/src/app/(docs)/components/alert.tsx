import copy from '@/copy/alert.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { alertPlayground } from '@/docs/playgrounds/feedback/alert'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { AlertExamples } from '@/examples/feedback/alert-examples'
import { AlertShowcase } from '@/examples/feedback/alert-showcase'

export function generateMetadata() {
  return writeControlMetadata(copy.title, '/components/alert', copy.description)
}

export default function AlertPage() {
  return (
    <ComponentPage
      showcase={<AlertShowcase />}
      description={copy.description}
      playground={alertPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <AlertExamples />
    </ComponentPage>
  )
}
