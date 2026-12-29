import copy from '@/copy/message.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { messagePlayground } from '@/docs/playgrounds/message'
import { MessageExamples } from '@/pages/message-examples'
import { MessageShowcase } from '@/pages/message-showcase'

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
