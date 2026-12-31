// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/message-scroller.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { messageScrollerPlayground } from '@/docs/playgrounds/chat/message-scroller'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { MessageScrollerExamples } from '@/examples/chat/message-scroller-examples'
import { MessageScrollerShowcase } from '@/examples/chat/message-scroller-showcase'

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
