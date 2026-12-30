// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/typing-dots.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { typingDotsPlayground } from '@/docs/playgrounds/chat/typing-dots'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { TypingDotsExamples } from '@/examples/chat/typing-dots-examples'
import { TypingDotsShowcase } from '@/examples/chat/typing-dots-showcase'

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
