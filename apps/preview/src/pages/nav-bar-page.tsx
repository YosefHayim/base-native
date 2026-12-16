import copy from '@/copy/nav-bar.json'
import { ComponentPage } from '@/docs/component-page'
import { NavBarPreview } from '@/pages/nav-bar-preview'

export function NavBarPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/nav-bar"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <NavBarPreview />
    </ComponentPage>
  )
}
