import copy from '@/copy/scroll-progress.json'
import { ComponentPage } from '@/docs/component-page'
import { ScrollProgressPreview } from '@/pages/scroll-progress-preview'
import { ScrollProgressShowcase } from '@/pages/scroll-progress-showcase'

export function ScrollProgressPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/scroll-progress"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ScrollProgressShowcase />}
      title={copy.title}
    >
      <ScrollProgressPreview />
    </ComponentPage>
  )
}
