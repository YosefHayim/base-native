import copy from '@/copy/dictation-button.json'
import { ComponentPage } from '@/docs/component-page'
import { dictationButtonPlayground } from '@/docs/playgrounds/dictation-button'
import { DictationButtonPreview } from '@/pages/dictation-button-preview'
import { DictationButtonShowcase } from '@/pages/dictation-button-showcase'

export function DictationButtonPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={dictationButtonPlayground}
      previewPath="/preview/dictation-button"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<DictationButtonShowcase />}
      title={copy.title}
    >
      <DictationButtonPreview />
    </ComponentPage>
  )
}
