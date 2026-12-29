import copy from '@/copy/prompt-suggestions.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { promptSuggestionsPlayground } from '@/docs/playgrounds/prompt-suggestions'
import { PromptSuggestionsExamples } from '@/pages/prompt-suggestions-examples'
import { PromptSuggestionsShowcase } from '@/pages/prompt-suggestions-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/prompt-suggestions',
    copy.description,
  )
}

export default function PromptSuggestionsPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={promptSuggestionsPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<PromptSuggestionsShowcase />}
      title={copy.title}
    >
      <PromptSuggestionsExamples />
    </ComponentPage>
  )
}
