import copy from '@/copy/dictation-button.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { dictationButtonPlayground } from '@/docs/playgrounds/dictation-button'
import { DictationButtonExamples } from '@/pages/dictation-button-examples'
import { DictationButtonShowcase } from '@/pages/dictation-button-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/dictation-button',
    copy.description,
  )
}

export default function DictationButtonPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={dictationButtonPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<DictationButtonShowcase />}
      title={copy.title}
    >
      <DictationButtonExamples />
    </ComponentPage>
  )
}
