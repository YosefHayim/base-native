import copy from '@/copy/navigation-menu.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { NavigationMenuPreview } from '@/pages/navigation-menu-preview'

export function NavigationMenuPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/navigation-menu"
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
      <NavigationMenuPreview />
    </ComponentPage>
  )
}
