import copy from '@/copy/hover-card.json'
import { ComponentPage } from '@/docs/component-page'
import { HoverCardPreview } from '@/pages/hover-card-preview'

export function HoverCardPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/hover-card"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <HoverCardPreview />
    </ComponentPage>
  )
}
