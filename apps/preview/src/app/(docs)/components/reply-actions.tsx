import copy from '@/copy/reply-actions.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { replyActionsPlayground } from '@/docs/playgrounds/reply-actions'
import { ReplyActionsExamples } from '@/pages/reply-actions-examples'
import { ReplyActionsShowcase } from '@/pages/reply-actions-showcase'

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
