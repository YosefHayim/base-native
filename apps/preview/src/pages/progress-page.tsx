import copy from '@/copy/progress.json'
import { ComponentPage } from '@/docs/component-page'
import { ProgressPreview } from '@/pages/progress-preview'
import { ProgressShowcase } from '@/pages/progress-showcase'

export function ProgressPage() {
  return (
    <ComponentPage
      showcase={<ProgressShowcase />}
      description={copy.description}
      previewPath="/preview/progress"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <ProgressPreview />
    </ComponentPage>
  )
}
