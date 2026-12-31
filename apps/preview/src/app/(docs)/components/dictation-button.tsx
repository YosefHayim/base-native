// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/dictation-button.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { dictationButtonPlayground } from '@/docs/playgrounds/chat/dictation-button'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { DictationButtonExamples } from '@/examples/chat/dictation-button-examples'
import { DictationButtonShowcase } from '@/examples/chat/dictation-button-showcase'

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
