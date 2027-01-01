// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { ReplyActionsExamples } from '@/components/ai/reply-actions/examples'
import { replyActionsPlayground } from '@/components/ai/reply-actions/playground'
import { ReplyActionsShowcase } from '@/components/ai/reply-actions/showcase'
import copy from '@/components/ai/reply-actions/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/reply-actions',
    copy.description,
  )
}

export default function ReplyActionsPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={replyActionsPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ReplyActionsShowcase />}
      title={copy.title}
    >
      <ReplyActionsExamples />
    </ComponentPage>
  )
}
