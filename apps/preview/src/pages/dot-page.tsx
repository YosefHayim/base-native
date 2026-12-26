import copy from '@/copy/dot.json'
import { ComponentPage } from '@/docs/component-page'
import { DotPreview } from '@/pages/dot-preview'
import { DotShowcase } from '@/pages/dot-showcase'

export function DotPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/dot"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<DotShowcase />}
      title={copy.title}
    >
      <DotPreview />
    </ComponentPage>
  )
}
