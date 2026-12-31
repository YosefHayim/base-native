// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/message.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { messagePlayground } from '@/docs/playgrounds/chat/message'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { MessageExamples } from '@/examples/chat/message-examples'
import { MessageShowcase } from '@/examples/chat/message-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/message',
    copy.description,
  )
}

export default function MessagePage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={messagePlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<MessageShowcase />}
      title={copy.title}
    >
      <MessageExamples />
    </ComponentPage>
  )
}
