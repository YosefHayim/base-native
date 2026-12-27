import copy from '@/copy/prompt-suggestions.json'
import { ComponentPage } from '@/docs/component-page'
import { PromptSuggestionsPreview } from '@/pages/prompt-suggestions-preview'
import { PromptSuggestionsShowcase } from '@/pages/prompt-suggestions-showcase'

export function PromptSuggestionsPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/prompt-suggestions"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<PromptSuggestionsShowcase />}
      title={copy.title}
    >
      <PromptSuggestionsPreview />
    </ComponentPage>
  )
}
