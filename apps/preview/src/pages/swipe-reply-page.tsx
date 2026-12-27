import copy from '@/copy/swipe-reply.json'
import { ComponentPage } from '@/docs/component-page'
import { SwipeReplyPreview } from '@/pages/swipe-reply-preview'
import { SwipeReplyShowcase } from '@/pages/swipe-reply-showcase'

export function SwipeReplyPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/swipe-reply"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<SwipeReplyShowcase />}
      title={copy.title}
    >
      <SwipeReplyPreview />
    </ComponentPage>
  )
}
