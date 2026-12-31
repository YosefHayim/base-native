// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/reply-actions.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { replyActionsPlayground } from '@/docs/playgrounds/ai/reply-actions'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { ReplyActionsExamples } from '@/examples/ai/reply-actions-examples'
import { ReplyActionsShowcase } from '@/examples/ai/reply-actions-showcase'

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
