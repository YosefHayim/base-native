import copy from '@/copy/dialog.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { dialogPlayground } from '@/docs/playgrounds/dialog'
import { DialogExamples } from '@/pages/dialog-examples'
import { DialogShowcase } from '@/pages/dialog-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/dialog',
    copy.description,
  )
}

export default function DialogPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={dialogPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<DialogShowcase />}
      title={copy.title}
    >
      <DialogExamples startsOpen={false} />
    </ComponentPage>
  )
}
