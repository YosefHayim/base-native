// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/goal-bar.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { goalBarPlayground } from '@/docs/playgrounds/charts/goal-bar'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { GoalBarExamples } from '@/examples/charts/goal-bar-examples'
import { GoalBarShowcase } from '@/examples/charts/goal-bar-showcase'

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
