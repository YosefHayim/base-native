// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/habit-garden.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { habitGardenPlayground } from '@/docs/playgrounds/play/habit-garden'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { HabitGardenExamples } from '@/examples/play/habit-garden-examples'
import { HabitGardenShowcase } from '@/examples/play/habit-garden-showcase'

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
