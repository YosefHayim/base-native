import copy from '@/copy/pill-pack.json'
import { ComponentPage } from '@/docs/component-page'
import { pillPackPlayground } from '@/docs/playgrounds/pill-pack'
import { PillPackPreview } from '@/pages/pill-pack-preview'
import { PillPackShowcase } from '@/pages/pill-pack-showcase'

export function PillPackPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={pillPackPlayground}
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
