import copy from '@/copy/model-selector.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { modelSelectorPlayground } from '@/docs/playgrounds/model-selector'
import { ModelSelectorExamples } from '@/pages/model-selector-examples'
import { ModelSelectorShowcase } from '@/pages/model-selector-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/model-selector',
    copy.description,
  )
}

export default function ModelSelectorPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={modelSelectorPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ModelSelectorShowcase />}
      title={copy.title}
    >
      <ModelSelectorExamples />
    </ComponentPage>
  )
}
