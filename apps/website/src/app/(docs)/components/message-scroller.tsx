// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { MessageScrollerExamples } from '@/components/chat/message-scroller/examples'
import { messageScrollerPlayground } from '@/components/chat/message-scroller/playground'
import { MessageScrollerShowcase } from '@/components/chat/message-scroller/showcase'
import copy from '@/components/chat/message-scroller/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/message-scroller',
    copy.description,
  )
}

export default function MessageScrollerPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={messageScrollerPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<MessageScrollerShowcase />}
      title={copy.title}
    >
      <MessageScrollerExamples />
    </ComponentPage>
  )
}
