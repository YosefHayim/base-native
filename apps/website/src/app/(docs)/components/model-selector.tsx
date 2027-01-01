// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { ModelSelectorExamples } from '@/components/ai/model-selector/examples'
import { modelSelectorPlayground } from '@/components/ai/model-selector/playground'
import { ModelSelectorShowcase } from '@/components/ai/model-selector/showcase'
import copy from '@/components/ai/model-selector/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
