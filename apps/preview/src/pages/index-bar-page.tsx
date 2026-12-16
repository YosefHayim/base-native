import copy from '@/copy/index-bar.json'
import { ComponentPage } from '@/docs/component-page'
import { IndexBarPreview } from '@/pages/index-bar-preview'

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
      title={copy.title}
    >
      <IndexBarPreview />
    </ComponentPage>
  )
}
