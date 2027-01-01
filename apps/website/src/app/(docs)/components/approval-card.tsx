// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { ApprovalCardExamples } from '@/components/ai/approval-card/examples'
import { approvalCardPlayground } from '@/components/ai/approval-card/playground'
import { ApprovalCardShowcase } from '@/components/ai/approval-card/showcase'
import copy from '@/components/ai/approval-card/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
