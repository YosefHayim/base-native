// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/attachment.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { attachmentPlayground } from '@/docs/playgrounds/chat/attachment'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { AttachmentExamples } from '@/examples/chat/attachment-examples'
import { AttachmentShowcase } from '@/examples/chat/attachment-showcase'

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
