import copy from '@/copy/thinking-trail.json'
import { ComponentPage } from '@/docs/component-page'
import { ThinkingTrailPreview } from '@/pages/thinking-trail-preview'
import { ThinkingTrailShowcase } from '@/pages/thinking-trail-showcase'

export function ThinkingTrailPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/thinking-trail"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ThinkingTrailShowcase />}
      title={copy.title}
    >
      <ThinkingTrailPreview />
    </ComponentPage>
  )
}
