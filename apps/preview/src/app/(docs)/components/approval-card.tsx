// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/approval-card.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { approvalCardPlayground } from '@/docs/playgrounds/ai/approval-card'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { ApprovalCardExamples } from '@/examples/ai/approval-card-examples'
import { ApprovalCardShowcase } from '@/examples/ai/approval-card-showcase'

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
