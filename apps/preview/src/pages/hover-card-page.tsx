import copy from '@/copy/hover-card.json'
import { ComponentPage } from '@/docs/component-page'
import { hoverCardPlayground } from '@/docs/playgrounds/hover-card'
import { HoverCardPreview } from '@/pages/hover-card-preview'
import { HoverCardShowcase } from '@/pages/hover-card-showcase'

export function HoverCardPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={hoverCardPlayground}
      previewPath="/preview/hover-card"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<HoverCardShowcase />}
      title={copy.title}
    >
      <HoverCardPreview />
    </ComponentPage>
  )
}
