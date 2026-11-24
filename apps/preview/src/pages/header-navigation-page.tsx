import copy from '@/copy/header-navigation.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { HeaderNavigationPreview } from '@/pages/header-navigation-preview'

export function HeaderNavigationPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/header-navigation"
      reference={{
        apiRows: copy.api,
        apiTitle: en.referenceApi,
        codeSample: copy.codeSample,
        codeTitle: en.referenceCode,
        installCommand: copy.installCommand,
        installTitle: en.referenceInstall,
        manualImport: copy.manualImport,
        manualLead: en.referenceManual,
      }}
      title={copy.title}
    >
      <HeaderNavigationPreview />
    </ComponentPage>
  )
}
