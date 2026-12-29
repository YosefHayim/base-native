import copy from '@/copy/money-flow.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { moneyFlowPlayground } from '@/docs/playgrounds/money-flow'
import { MoneyFlowExamples } from '@/pages/money-flow-examples'
import { MoneyFlowShowcase } from '@/pages/money-flow-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/money-flow',
    copy.description,
  )
}

export default function MoneyFlowPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={moneyFlowPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<MoneyFlowShowcase />}
      title={copy.title}
    >
      <MoneyFlowExamples />
    </ComponentPage>
  )
}
