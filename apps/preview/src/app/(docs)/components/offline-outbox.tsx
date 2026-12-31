// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/offline-outbox.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { offlineOutboxPlayground } from '@/docs/playgrounds/feedback/offline-outbox'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { OfflineOutboxExamples } from '@/examples/feedback/offline-outbox-examples'
import { OfflineOutboxShowcase } from '@/examples/feedback/offline-outbox-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/offline-outbox',
    copy.description,
  )
}

export default function OfflineOutboxPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={offlineOutboxPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<OfflineOutboxShowcase />}
      title={copy.title}
    >
      <OfflineOutboxExamples />
    </ComponentPage>
  )
}
