// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { MobileAppStoreButtonsExamples } from '@/components/buttons/mobile-app-store-buttons/examples'
import { mobileAppStoreButtonsPlayground } from '@/components/buttons/mobile-app-store-buttons/playground'
import { MobileAppStoreButtonsShowcase } from '@/components/buttons/mobile-app-store-buttons/showcase'
import copy from '@/components/buttons/mobile-app-store-buttons/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
