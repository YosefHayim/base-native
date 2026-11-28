import copy from '@/copy/mobile-app-store-buttons.json'
import { ComponentPage } from '@/docs/component-page'
import { MobileAppStoreButtonsPreview } from '@/pages/mobile-app-store-buttons-preview'

export function MobileAppStoreButtonsPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/mobile-app-store-buttons"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <MobileAppStoreButtonsPreview />
    </ComponentPage>
  )
}
