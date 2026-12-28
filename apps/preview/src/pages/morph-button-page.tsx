import copy from '@/copy/morph-button.json'
import { ComponentPage } from '@/docs/component-page'
import { morphButtonPlayground } from '@/docs/playgrounds/morph-button'
import { MorphButtonPreview } from '@/pages/morph-button-preview'
import { MorphButtonShowcase } from '@/pages/morph-button-showcase'

export function MorphButtonPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={morphButtonPlayground}
      previewPath="/preview/morph-button"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<MorphButtonShowcase />}
      title={copy.title}
    >
      <MorphButtonPreview />
    </ComponentPage>
  )
}
