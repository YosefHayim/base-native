import copy from '@/copy/habit-garden.json'
import { ComponentPage } from '@/docs/component-page'
import { habitGardenPlayground } from '@/docs/playgrounds/habit-garden'
import { HabitGardenPreview } from '@/pages/habit-garden-preview'
import { HabitGardenShowcase } from '@/pages/habit-garden-showcase'

export function HabitGardenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={habitGardenPlayground}
      previewPath="/preview/habit-garden"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<HabitGardenShowcase />}
      title={copy.title}
    >
      <HabitGardenPreview />
    </ComponentPage>
  )
}
