import copy from '@/copy/goal-bar.json'
import { ComponentPage } from '@/docs/component-page'
import { goalBarPlayground } from '@/docs/playgrounds/goal-bar'
import { GoalBarPreview } from '@/pages/goal-bar-preview'
import { GoalBarShowcase } from '@/pages/goal-bar-showcase'

export function GoalBarPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={goalBarPlayground}
      previewPath="/preview/goal-bar"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<GoalBarShowcase />}
      title={copy.title}
    >
      <GoalBarPreview />
    </ComponentPage>
  )
}
