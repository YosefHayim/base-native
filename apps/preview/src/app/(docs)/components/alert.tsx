import copy from '@/copy/alert.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { alertPlayground } from '@/docs/playgrounds/alert'
import { AlertExamples } from '@/pages/alert-examples'
import { AlertShowcase } from '@/pages/alert-showcase'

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
