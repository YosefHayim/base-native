import copy from '@/copy/swipe-action.json'
import { ComponentPage } from '@/docs/component-page'
import { SwipeActionPreview } from '@/pages/swipe-action-preview'

export function SwipeActionPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/swipe-action"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      title={copy.title}
    >
      <SwipeActionPreview />
    </ComponentPage>
  )
}
