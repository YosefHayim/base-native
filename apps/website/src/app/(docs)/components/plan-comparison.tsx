// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { PlanComparisonExamples } from '@/components/shop/plan-comparison/examples'
import { planComparisonPlayground } from '@/components/shop/plan-comparison/playground'
import { PlanComparisonShowcase } from '@/components/shop/plan-comparison/showcase'
import copy from '@/components/shop/plan-comparison/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/plan-comparison',
    copy.description,
  )
}

export default function PlanComparisonPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={planComparisonPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<PlanComparisonShowcase />}
      title={copy.title}
    >
      <PlanComparisonExamples />
    </ComponentPage>
  )
}
