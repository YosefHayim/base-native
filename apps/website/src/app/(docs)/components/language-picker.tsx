// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { LanguagePickerExamples } from '@/components/choices/language-picker/examples'
import { languagePickerPlayground } from '@/components/choices/language-picker/playground'
import { LanguagePickerShowcase } from '@/components/choices/language-picker/showcase'
import copy from '@/components/choices/language-picker/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/language-picker',
    copy.description,
  )
}

export default function LanguagePickerPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={languagePickerPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<LanguagePickerShowcase />}
      title={copy.title}
    >
      <LanguagePickerExamples />
    </ComponentPage>
  )
}
