import copy from '@/copy/index-bar.json'
import { ComponentPage } from '@/docs/component-page'
import { IndexBarPreview } from '@/pages/index-bar-preview'
import { IndexBarShowcase } from '@/pages/index-bar-showcase'

export function IndexBarPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/index-bar"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<IndexBarShowcase />}
      title={copy.title}
    >
      <IndexBarPreview />
    </ComponentPage>
  )
}
