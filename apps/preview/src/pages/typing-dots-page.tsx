import copy from '@/copy/typing-dots.json'
import { ComponentPage } from '@/docs/component-page'
import { TypingDotsPreview } from '@/pages/typing-dots-preview'
import { TypingDotsShowcase } from '@/pages/typing-dots-showcase'

export function TypingDotsPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/typing-dots"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<TypingDotsShowcase />}
      title={copy.title}
    >
      <TypingDotsPreview />
    </ComponentPage>
  )
}
