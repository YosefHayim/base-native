import copy from '@/copy/scroll-progress.json'
import { ComponentPage } from '@/docs/component-page'
import { scrollProgressPlayground } from '@/docs/playgrounds/scroll-progress'
import { ScrollProgressPreview } from '@/pages/scroll-progress-preview'
import { ScrollProgressShowcase } from '@/pages/scroll-progress-showcase'

export function ScrollProgressPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={scrollProgressPlayground}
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
