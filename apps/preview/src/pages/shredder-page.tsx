import copy from '@/copy/shredder.json'
import { ComponentPage } from '@/docs/component-page'
import { shredderPlayground } from '@/docs/playgrounds/shredder'
import { ShredderPreview } from '@/pages/shredder-preview'
import { ShredderShowcase } from '@/pages/shredder-showcase'

export function ShredderPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={shredderPlayground}
      previewPath="/preview/shredder"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ShredderShowcase />}
      title={copy.title}
    >
      <ShredderPreview />
    </ComponentPage>
  )
}
