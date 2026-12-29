import copy from '@/copy/offline-outbox.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { offlineOutboxPlayground } from '@/docs/playgrounds/offline-outbox'
import { OfflineOutboxExamples } from '@/pages/offline-outbox-examples'
import { OfflineOutboxShowcase } from '@/pages/offline-outbox-showcase'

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
