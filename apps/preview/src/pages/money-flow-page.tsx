import copy from '@/copy/money-flow.json'
import { ComponentPage } from '@/docs/component-page'
import { moneyFlowPlayground } from '@/docs/playgrounds/money-flow'
import { MoneyFlowPreview } from '@/pages/money-flow-preview'
import { MoneyFlowShowcase } from '@/pages/money-flow-showcase'

export function MoneyFlowPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={moneyFlowPlayground}
      previewPath="/preview/money-flow"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<MoneyFlowShowcase />}
      title={copy.title}
    >
      <MoneyFlowPreview />
    </ComponentPage>
  )
}
