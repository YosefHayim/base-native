// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { HabitGardenExamples } from '@/components/play/habit-garden/examples'
import { habitGardenPlayground } from '@/components/play/habit-garden/playground'
import { HabitGardenShowcase } from '@/components/play/habit-garden/showcase'
import copy from '@/components/play/habit-garden/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
      <HabitGardenExamples />
    </ComponentPage>
  )
}
