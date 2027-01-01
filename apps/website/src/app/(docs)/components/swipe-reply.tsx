// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { SwipeReplyExamples } from '@/components/chat/swipe-reply/examples'
import { swipeReplyPlayground } from '@/components/chat/swipe-reply/playground'
import { SwipeReplyShowcase } from '@/components/chat/swipe-reply/showcase'
import copy from '@/components/chat/swipe-reply/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
