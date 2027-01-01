// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { MessageExamples } from '@/components/chat/message/examples'
import { messagePlayground } from '@/components/chat/message/playground'
import { MessageShowcase } from '@/components/chat/message/showcase'
import copy from '@/components/chat/message/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
