// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { AttachmentExamples } from '@/components/chat/attachment/examples'
import { attachmentPlayground } from '@/components/chat/attachment/playground'
import { AttachmentShowcase } from '@/components/chat/attachment/showcase'
import copy from '@/components/chat/attachment/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
