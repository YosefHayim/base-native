import copy from '@/copy/header-navigation.json'
import { ComponentPage } from '@/docs/component-page'
import { HeaderNavigationPreview } from '@/pages/header-navigation-preview'

export function HeaderNavigationPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/header-navigation"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <HeaderNavigationPreview />
    </ComponentPage>
  )
}
