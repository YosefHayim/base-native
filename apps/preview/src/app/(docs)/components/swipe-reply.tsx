import copy from '@/copy/swipe-reply.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { swipeReplyPlayground } from '@/docs/playgrounds/swipe-reply'
import { SwipeReplyExamples } from '@/pages/swipe-reply-examples'
import { SwipeReplyShowcase } from '@/pages/swipe-reply-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/swipe-reply',
    copy.description,
  )
}

export default function SwipeReplyPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={swipeReplyPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<SwipeReplyShowcase />}
      title={copy.title}
    >
      <SwipeReplyExamples />
    </ComponentPage>
  )
}
