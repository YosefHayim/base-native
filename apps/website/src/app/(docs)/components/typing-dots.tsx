// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { TypingDotsExamples } from '@/components/chat/typing-dots/examples'
import { typingDotsPlayground } from '@/components/chat/typing-dots/playground'
import { TypingDotsShowcase } from '@/components/chat/typing-dots/showcase'
import copy from '@/components/chat/typing-dots/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/typing-dots',
    copy.description,
  )
}

export default function TypingDotsPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={typingDotsPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<TypingDotsShowcase />}
      title={copy.title}
    >
      <TypingDotsExamples />
    </ComponentPage>
  )
}
