import copy from '@/copy/reply-actions.json'
import { ComponentPage } from '@/docs/component-page'
import { ReplyActionsPreview } from '@/pages/reply-actions-preview'
import { ReplyActionsShowcase } from '@/pages/reply-actions-showcase'

export function ReplyActionsPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/reply-actions"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ReplyActionsShowcase />}
      title={copy.title}
    >
      <ReplyActionsPreview />
    </ComponentPage>
  )
}
