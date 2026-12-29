import copy from '@/copy/attachment.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { attachmentPlayground } from '@/docs/playgrounds/attachment'
import { AttachmentExamples } from '@/pages/attachment-examples'
import { AttachmentShowcase } from '@/pages/attachment-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/attachment',
    copy.description,
  )
}

export default function AttachmentPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={attachmentPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<AttachmentShowcase />}
      title={copy.title}
    >
      <AttachmentExamples />
    </ComponentPage>
  )
}
