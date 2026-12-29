import copy from '@/copy/mobile-app-store-buttons.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { mobileAppStoreButtonsPlayground } from '@/docs/playgrounds/mobile-app-store-buttons'
import { MobileAppStoreButtonsExamples } from '@/pages/mobile-app-store-buttons-examples'
import { MobileAppStoreButtonsShowcase } from '@/pages/mobile-app-store-buttons-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/mobile-app-store-buttons',
    copy.description,
  )
}

export default function MobileAppStoreButtonsPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={mobileAppStoreButtonsPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<MobileAppStoreButtonsShowcase />}
      title={copy.title}
    >
      <MobileAppStoreButtonsExamples />
    </ComponentPage>
  )
}
