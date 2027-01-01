// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { StreakMapExamples } from '@/components/charts/streak-map/examples'
import { streakMapPlayground } from '@/components/charts/streak-map/playground'
import { StreakMapShowcase } from '@/components/charts/streak-map/showcase'
import copy from '@/components/charts/streak-map/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/streak-map',
    copy.description,
  )
}

export default function StreakMapPage() {
  return (
    <ComponentPage
      answers={copy.answers}
      description={copy.description}
      playground={streakMapPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<StreakMapShowcase />}
      title={copy.title}
    >
      <StreakMapExamples />
    </ComponentPage>
  )
}
