// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/money-flow.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { moneyFlowPlayground } from '@/docs/playgrounds/charts/money-flow'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { MoneyFlowExamples } from '@/examples/charts/money-flow-examples'
import { MoneyFlowShowcase } from '@/examples/charts/money-flow-showcase'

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
