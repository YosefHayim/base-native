import copy from '@/copy/prompt-suggestions.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { PromptSuggestionsPage } from '@/pages/prompt-suggestions-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Prompt suggestions',
    '/components/prompt-suggestions',
    copy.description,
  )
}

export default function PromptSuggestionsRoute() {
  return <PromptSuggestionsPage />
}
