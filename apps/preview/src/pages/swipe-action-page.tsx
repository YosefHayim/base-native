import copy from '@/copy/swipe-action.json'
import { ComponentPage } from '@/docs/component-page'
import { swipeActionPlayground } from '@/docs/playgrounds/swipe-action'
import { SwipeActionPreview } from '@/pages/swipe-action-preview'
import { SwipeActionShowcase } from '@/pages/swipe-action-showcase'

export function SwipeActionPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={swipeActionPlayground}
      previewPath="/preview/swipe-action"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<SwipeActionShowcase />}
      title={copy.title}
    >
      <SwipeActionPreview />
    </ComponentPage>
  )
}
