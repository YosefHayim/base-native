import copy from '@/copy/language-picker.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { languagePickerPlayground } from '@/docs/playgrounds/language-picker'
import { LanguagePickerExamples } from '@/pages/language-picker-examples'
import { LanguagePickerShowcase } from '@/pages/language-picker-showcase'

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
