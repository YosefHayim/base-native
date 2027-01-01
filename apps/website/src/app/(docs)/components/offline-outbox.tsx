// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { OfflineOutboxExamples } from '@/components/feedback/offline-outbox/examples'
import { offlineOutboxPlayground } from '@/components/feedback/offline-outbox/playground'
import { OfflineOutboxShowcase } from '@/components/feedback/offline-outbox/showcase'
import copy from '@/components/feedback/offline-outbox/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
