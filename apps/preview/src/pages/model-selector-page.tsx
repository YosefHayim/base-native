import copy from '@/copy/model-selector.json'
import { ComponentPage } from '@/docs/component-page'
import { modelSelectorPlayground } from '@/docs/playgrounds/model-selector'
import { ModelSelectorPreview } from '@/pages/model-selector-preview'
import { ModelSelectorShowcase } from '@/pages/model-selector-showcase'

export function ModelSelectorPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={modelSelectorPlayground}
      previewPath="/preview/model-selector"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ModelSelectorShowcase />}
      title={copy.title}
    >
      <ModelSelectorPreview />
    </ComponentPage>
  )
}
