// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { MoneyFlowExamples } from '@/components/charts/money-flow/examples'
import { moneyFlowPlayground } from '@/components/charts/money-flow/playground'
import { MoneyFlowShowcase } from '@/components/charts/money-flow/showcase'
import copy from '@/components/charts/money-flow/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
