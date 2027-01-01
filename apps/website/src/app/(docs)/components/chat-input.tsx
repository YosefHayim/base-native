// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { ChatInputExamples } from '@/components/chat/chat-input/examples'
import { chatInputPlayground } from '@/components/chat/chat-input/playground'
import { ChatInputShowcase } from '@/components/chat/chat-input/showcase'
import copy from '@/components/chat/chat-input/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/chat-input',
    copy.description,
  )
}

export default function ChatInputPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={chatInputPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ChatInputShowcase />}
      title={copy.title}
    >
      <ChatInputExamples />
    </ComponentPage>
  )
}
