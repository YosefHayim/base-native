import copy from '@/copy/streak-map.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { streakMapPlayground } from '@/docs/playgrounds/streak-map'
import { StreakMapExamples } from '@/pages/streak-map-examples'
import { StreakMapShowcase } from '@/pages/streak-map-showcase'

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
