import copy from '@/copy/background-pattern.json'
import { ComponentPage } from '@/docs/component-page'
import { BackgroundPatternPreview } from '@/pages/background-pattern-preview'
import { BackgroundPatternShowcase } from '@/pages/background-pattern-showcase'

export function BackgroundPatternPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/background-pattern"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<BackgroundPatternShowcase />}
      title={copy.title}
    >
      <BackgroundPatternPreview />
    </ComponentPage>
  )
}
