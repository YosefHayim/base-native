// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { AlertExamples } from '@/components/feedback/alert/examples'
import { alertPlayground } from '@/components/feedback/alert/playground'
import { AlertShowcase } from '@/components/feedback/alert/showcase'
import copy from '@/components/feedback/alert/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
