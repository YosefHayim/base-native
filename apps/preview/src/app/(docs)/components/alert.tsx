// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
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
      description={copy.description}
      playground={alertPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<AlertShowcase />}
      title={copy.title}
    >
      <AlertExamples />
    </ComponentPage>
  )
}
