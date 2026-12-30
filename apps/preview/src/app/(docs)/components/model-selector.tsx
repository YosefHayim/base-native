// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/model-selector.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { modelSelectorPlayground } from '@/docs/playgrounds/ai/model-selector'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { ModelSelectorExamples } from '@/examples/ai/model-selector-examples'
import { ModelSelectorShowcase } from '@/examples/ai/model-selector-showcase'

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
