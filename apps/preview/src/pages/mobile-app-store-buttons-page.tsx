import copy from '@/copy/mobile-app-store-buttons.json'
import { ComponentPage } from '@/docs/component-page'
import { mobileAppStoreButtonsPlayground } from '@/docs/playgrounds/mobile-app-store-buttons'
import { MobileAppStoreButtonsPreview } from '@/pages/mobile-app-store-buttons-preview'
import { MobileAppStoreButtonsShowcase } from '@/pages/mobile-app-store-buttons-showcase'

export function MobileAppStoreButtonsPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={mobileAppStoreButtonsPlayground}
      previewPath="/preview/mobile-app-store-buttons"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<MobileAppStoreButtonsShowcase />}
      title={copy.title}
    >
      <MobileAppStoreButtonsPreview />
    </ComponentPage>
  )
}
