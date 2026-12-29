import copy from '@/copy/floor-plan.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { floorPlanPlayground } from '@/docs/playgrounds/floor-plan'
import { FloorPlanPreview } from '@/pages/floor-plan-preview'
import { FloorPlanShowcase } from '@/pages/floor-plan-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/floor-plan',
    copy.description,
  )
}

export default function FloorPlanPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={floorPlanPlayground}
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
