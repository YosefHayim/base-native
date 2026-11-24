import copy from '@/copy/activity-feed.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { ActivityFeedPreview } from '@/pages/activity-feed-preview'

export function ActivityFeedPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/activity-feed"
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
      <ActivityFeedPreview />
    </ComponentPage>
  )
}
