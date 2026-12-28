import copy from '@/copy/day-ring.json'
import { ComponentPage } from '@/docs/component-page'
import { dayRingPlayground } from '@/docs/playgrounds/day-ring'
import { DayRingPreview } from '@/pages/day-ring-preview'
import { DayRingShowcase } from '@/pages/day-ring-showcase'

export function DayRingPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={dayRingPlayground}
      previewPath="/preview/day-ring"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<DayRingShowcase />}
      title={copy.title}
    >
      <DayRingPreview />
    </ComponentPage>
  )
}
