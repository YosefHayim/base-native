import copy from '@/copy/live-pill.json'
import { ComponentPage } from '@/docs/component-page'
import { LivePillPreview } from '@/pages/live-pill-preview'
import { LivePillShowcase } from '@/pages/live-pill-showcase'

export function LivePillPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/live-pill"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<LivePillShowcase />}
      title={copy.title}
    >
      <LivePillPreview />
    </ComponentPage>
  )
}
