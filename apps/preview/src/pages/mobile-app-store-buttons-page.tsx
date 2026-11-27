import copy from '@/copy/mobile-app-store-buttons.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { MobileAppStoreButtonsPreview } from '@/pages/mobile-app-store-buttons-preview'

export function MobileAppStoreButtonsPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/mobile-app-store-buttons"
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
      <MobileAppStoreButtonsPreview />
    </ComponentPage>
  )
}
