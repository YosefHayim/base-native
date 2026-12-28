import copy from '@/copy/streak-map.json'
import { ComponentPage } from '@/docs/component-page'
import { streakMapPlayground } from '@/docs/playgrounds/streak-map'
import { StreakMapPreview } from '@/pages/streak-map-preview'
import { StreakMapShowcase } from '@/pages/streak-map-showcase'

export function StreakMapPage() {
  return (
    <ComponentPage
      answers={copy.answers}
      description={copy.description}
      playground={streakMapPlayground}
      previewPath="/preview/streak-map"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<StreakMapShowcase />}
      title={copy.title}
    >
      <StreakMapPreview />
    </ComponentPage>
  )
}
