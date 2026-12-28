import copy from '@/copy/plan-comparison.json'
import { ComponentPage } from '@/docs/component-page'
import { planComparisonPlayground } from '@/docs/playgrounds/plan-comparison'
import { PlanComparisonPreview } from '@/pages/plan-comparison-preview'
import { PlanComparisonShowcase } from '@/pages/plan-comparison-showcase'

export function PlanComparisonPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={planComparisonPlayground}
      previewPath="/preview/plan-comparison"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<PlanComparisonShowcase />}
      title={copy.title}
    >
      <PlanComparisonPreview />
    </ComponentPage>
  )
}
