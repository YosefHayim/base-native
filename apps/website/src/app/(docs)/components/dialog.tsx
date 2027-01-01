import { DialogExamples } from '@/components/overlays/dialog/examples'
import { dialogPlayground } from '@/components/overlays/dialog/playground'
import { DialogShowcase } from '@/components/overlays/dialog/showcase'
import copy from '@/components/overlays/dialog/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
      askedQuestions={copy.askedQuestions}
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
