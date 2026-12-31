// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/plan-comparison.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { planComparisonPlayground } from '@/docs/playgrounds/shop/plan-comparison'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { PlanComparisonExamples } from '@/examples/shop/plan-comparison-examples'
import { PlanComparisonShowcase } from '@/examples/shop/plan-comparison-showcase'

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
