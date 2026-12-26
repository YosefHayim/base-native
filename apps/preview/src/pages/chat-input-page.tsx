import copy from '@/copy/chat-input.json'
import { ComponentPage } from '@/docs/component-page'
import { ChatInputPreview } from '@/pages/chat-input-preview'
import { ChatInputShowcase } from '@/pages/chat-input-showcase'

export function ChatInputPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/chat-input"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ChatInputShowcase />}
      title={copy.title}
    >
      <ChatInputPreview />
    </ComponentPage>
  )
}
