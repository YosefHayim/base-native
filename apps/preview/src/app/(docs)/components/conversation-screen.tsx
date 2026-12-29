import copy from '@/copy/conversation-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { MessagesPhone } from '@/docs/messages-phone'
import { writeControlMetadata } from '@/docs/page-metadata'
import { conversationScreenPlayground } from '@/docs/playgrounds/conversation-screen'
import { describeWords } from '@/docs/screen-words'
import { ConversationScreenExamples } from '@/pages/conversation-screen-examples'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/conversation-screen',
    copy.description,
  )
}

export default function ConversationScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={conversationScreenPlayground}
      reference={{
        apiRows: [
          ...copy.api,
          ...describeWords('ConversationWords', copy.words),
        ],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<MessagesPhone hint={copy.hint} startsAt="conversation" />}
      title={copy.title}
    >
      <ConversationScreenExamples />
    </ComponentPage>
  )
}
