// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/prompt-suggestions.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { promptSuggestionsPlayground } from '@/docs/playgrounds/ai/prompt-suggestions'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { PromptSuggestionsExamples } from '@/examples/ai/prompt-suggestions-examples'
import { PromptSuggestionsShowcase } from '@/examples/ai/prompt-suggestions-showcase'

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
