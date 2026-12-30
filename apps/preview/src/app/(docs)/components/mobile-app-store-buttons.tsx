// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/mobile-app-store-buttons.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { mobileAppStoreButtonsPlayground } from '@/docs/playgrounds/buttons/mobile-app-store-buttons'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { MobileAppStoreButtonsExamples } from '@/examples/buttons/mobile-app-store-buttons-examples'
import { MobileAppStoreButtonsShowcase } from '@/examples/buttons/mobile-app-store-buttons-showcase'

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
