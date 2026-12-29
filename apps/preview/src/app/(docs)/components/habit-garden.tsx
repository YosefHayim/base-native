import copy from '@/copy/habit-garden.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { habitGardenPlayground } from '@/docs/playgrounds/habit-garden'
import { HabitGardenPreview } from '@/pages/habit-garden-preview'
import { HabitGardenShowcase } from '@/pages/habit-garden-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/habit-garden',
    copy.description,
  )
}

export default function HabitGardenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={habitGardenPlayground}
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
