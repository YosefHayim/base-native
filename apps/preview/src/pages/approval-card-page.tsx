import copy from '@/copy/approval-card.json'
import { ComponentPage } from '@/docs/component-page'
import { approvalCardPlayground } from '@/docs/playgrounds/approval-card'
import { ApprovalCardPreview } from '@/pages/approval-card-preview'
import { ApprovalCardShowcase } from '@/pages/approval-card-showcase'

export function ApprovalCardPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={approvalCardPlayground}
      previewPath="/preview/approval-card"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ApprovalCardShowcase />}
      title={copy.title}
    >
      <ApprovalCardPreview />
    </ComponentPage>
  )
}
