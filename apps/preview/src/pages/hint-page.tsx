import copy from '@/copy/hint.json'
import { ComponentPage } from '@/docs/component-page'
import { hintPlayground } from '@/docs/playgrounds/hint'
import { HintPreview } from '@/pages/hint-preview'
import { HintShowcase } from '@/pages/hint-showcase'

export function HintPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={hintPlayground}
      previewPath="/preview/hint"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<HintShowcase />}
      title={copy.title}
    >
      <HintPreview />
    </ComponentPage>
  )
}
