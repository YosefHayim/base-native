// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { GoalBarExamples } from '@/components/charts/goal-bar/examples'
import { goalBarPlayground } from '@/components/charts/goal-bar/playground'
import { GoalBarShowcase } from '@/components/charts/goal-bar/showcase'
import copy from '@/components/charts/goal-bar/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/goal-bar',
    copy.description,
  )
}

export default function GoalBarPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={goalBarPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<GoalBarShowcase />}
      title={copy.title}
    >
      <GoalBarExamples />
    </ComponentPage>
  )
}
