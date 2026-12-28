import copy from '@/copy/floor-plan.json'
import { ComponentPage } from '@/docs/component-page'
import { floorPlanPlayground } from '@/docs/playgrounds/floor-plan'
import { FloorPlanPreview } from '@/pages/floor-plan-preview'
import { FloorPlanShowcase } from '@/pages/floor-plan-showcase'

export function FloorPlanPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={floorPlanPlayground}
      previewPath="/preview/floor-plan"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<FloorPlanShowcase />}
      title={copy.title}
    >
      <FloorPlanPreview />
    </ComponentPage>
  )
}
