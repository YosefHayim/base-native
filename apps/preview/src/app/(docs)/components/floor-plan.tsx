// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/floor-plan.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { floorPlanPlayground } from '@/docs/playgrounds/maps-and-places/floor-plan'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { FloorPlanExamples } from '@/examples/maps-and-places/floor-plan-examples'
import { FloorPlanShowcase } from '@/examples/maps-and-places/floor-plan-showcase'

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
