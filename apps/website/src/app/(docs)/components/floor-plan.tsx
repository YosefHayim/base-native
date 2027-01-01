// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { FloorPlanExamples } from '@/components/maps-and-places/floor-plan/examples'
import { floorPlanPlayground } from '@/components/maps-and-places/floor-plan/playground'
import { FloorPlanShowcase } from '@/components/maps-and-places/floor-plan/showcase'
import copy from '@/components/maps-and-places/floor-plan/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
      <FloorPlanExamples />
    </ComponentPage>
  )
}
