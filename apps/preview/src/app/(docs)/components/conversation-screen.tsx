import copy from '@/copy/conversation-screen.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { describeWords } from '@/docs/component-page/screen-words'
import { conversationScreenPlayground } from '@/docs/playgrounds/screens/conversation-screen'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { MessagesPhone } from '@/docs/stages/messages-phone'
import { ConversationScreenExamples } from '@/examples/screens/conversation-screen-examples'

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
