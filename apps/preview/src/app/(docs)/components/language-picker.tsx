// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/language-picker.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { languagePickerPlayground } from '@/docs/playgrounds/choices/language-picker'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { LanguagePickerExamples } from '@/examples/choices/language-picker-examples'
import { LanguagePickerShowcase } from '@/examples/choices/language-picker-showcase'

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
