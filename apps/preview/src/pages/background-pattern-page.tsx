import copy from '@/copy/background-pattern.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { BackgroundPatternPreview } from '@/pages/background-pattern-preview'

export function BackgroundPatternPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/background-pattern"
      reference={{
        apiRows: copy.api,
        apiTitle: en.referenceApi,
        codeSample: copy.codeSample,
        codeTitle: en.referenceCode,
        installCommand: copy.installCommand,
        installTitle: en.referenceInstall,
        manualImport: copy.manualImport,
        manualLead: en.referenceManual,
      }}
      title={copy.title}
    >
      <BackgroundPatternPreview />
    </ComponentPage>
  )
}
