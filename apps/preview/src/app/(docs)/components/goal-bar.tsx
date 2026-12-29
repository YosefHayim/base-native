import copy from '@/copy/goal-bar.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { goalBarPlayground } from '@/docs/playgrounds/goal-bar'
import { GoalBarExamples } from '@/pages/goal-bar-examples'
import { GoalBarShowcase } from '@/pages/goal-bar-showcase'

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
