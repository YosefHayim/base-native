import copy from '@/copy/plan-comparison.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { planComparisonPlayground } from '@/docs/playgrounds/plan-comparison'
import { PlanComparisonPreview } from '@/pages/plan-comparison-preview'
import { PlanComparisonShowcase } from '@/pages/plan-comparison-showcase'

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
      <PlanComparisonPreview />
    </ComponentPage>
  )
}
