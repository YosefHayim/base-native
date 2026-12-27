import copy from '@/copy/one-line.json'
import { ComponentPage } from '@/docs/component-page'
import { OneLinePreview } from '@/pages/one-line-preview'
import { OneLineShowcase } from '@/pages/one-line-showcase'

export function OneLinePage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/one-line"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<OneLineShowcase />}
      title={copy.title}
    >
      <OneLinePreview />
    </ComponentPage>
  )
}
