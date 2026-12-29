import copy from '@/copy/chat-input.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { chatInputPlayground } from '@/docs/playgrounds/chat-input'
import { ChatInputExamples } from '@/pages/chat-input-examples'
import { ChatInputShowcase } from '@/pages/chat-input-showcase'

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
