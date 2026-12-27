import copy from '@/copy/pill-pack.json'
import { ComponentPage } from '@/docs/component-page'
import { PillPackPreview } from '@/pages/pill-pack-preview'
import { PillPackShowcase } from '@/pages/pill-pack-showcase'

export function PillPackPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/pill-pack"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<PillPackShowcase />}
      title={copy.title}
    >
      <PillPackPreview />
    </ComponentPage>
  )
}
