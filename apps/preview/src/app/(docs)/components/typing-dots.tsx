import copy from '@/copy/typing-dots.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { typingDotsPlayground } from '@/docs/playgrounds/typing-dots'
import { TypingDotsExamples } from '@/pages/typing-dots-examples'
import { TypingDotsShowcase } from '@/pages/typing-dots-showcase'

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
