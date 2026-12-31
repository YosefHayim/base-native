// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/swipe-reply.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { swipeReplyPlayground } from '@/docs/playgrounds/chat/swipe-reply'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { SwipeReplyExamples } from '@/examples/chat/swipe-reply-examples'
import { SwipeReplyShowcase } from '@/examples/chat/swipe-reply-showcase'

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
