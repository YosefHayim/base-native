import copy from '@/copy/app-bar.json'
import { ComponentPage } from '@/docs/component-page'
import { AppBarPreview } from '@/pages/app-bar-preview'

export function AppBarPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/app-bar"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <AppBarPreview />
    </ComponentPage>
  )
}
