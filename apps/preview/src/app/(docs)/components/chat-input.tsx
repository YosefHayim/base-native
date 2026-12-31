// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/chat-input.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { chatInputPlayground } from '@/docs/playgrounds/chat/chat-input'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { ChatInputExamples } from '@/examples/chat/chat-input-examples'
import { ChatInputShowcase } from '@/examples/chat/chat-input-showcase'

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
