import copy from '@/copy/punch-card.json'
import { ComponentPage } from '@/docs/component-page'
import { punchCardPlayground } from '@/docs/playgrounds/punch-card'
import { PunchCardPreview } from '@/pages/punch-card-preview'
import { PunchCardShowcase } from '@/pages/punch-card-showcase'

export function PunchCardPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={punchCardPlayground}
      previewPath="/preview/punch-card"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<PunchCardShowcase />}
      title={copy.title}
    >
      <PunchCardPreview />
    </ComponentPage>
  )
}
