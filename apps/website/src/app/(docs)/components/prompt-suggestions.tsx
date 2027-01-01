// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { PromptSuggestionsExamples } from '@/components/ai/prompt-suggestions/examples'
import { promptSuggestionsPlayground } from '@/components/ai/prompt-suggestions/playground'
import { PromptSuggestionsShowcase } from '@/components/ai/prompt-suggestions/showcase'
import copy from '@/components/ai/prompt-suggestions/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
