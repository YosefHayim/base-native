// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/streak-map.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { streakMapPlayground } from '@/docs/playgrounds/charts/streak-map'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { StreakMapExamples } from '@/examples/charts/streak-map-examples'
import { StreakMapShowcase } from '@/examples/charts/streak-map-showcase'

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
