import copy from '@/copy/approval-card.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { approvalCardPlayground } from '@/docs/playgrounds/approval-card'
import { ApprovalCardExamples } from '@/pages/approval-card-examples'
import { ApprovalCardShowcase } from '@/pages/approval-card-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/approval-card',
    copy.description,
  )
}

export default function ApprovalCardPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={approvalCardPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ApprovalCardShowcase />}
      title={copy.title}
    >
      <ApprovalCardExamples />
    </ComponentPage>
  )
}
