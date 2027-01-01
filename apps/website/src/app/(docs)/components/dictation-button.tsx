// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { DictationButtonExamples } from '@/components/chat/dictation-button/examples'
import { dictationButtonPlayground } from '@/components/chat/dictation-button/playground'
import { DictationButtonShowcase } from '@/components/chat/dictation-button/showcase'
import copy from '@/components/chat/dictation-button/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
