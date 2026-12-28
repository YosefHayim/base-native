import copy from '@/copy/one-line.json'
import { ComponentPage } from '@/docs/component-page'
import { oneLinePlayground } from '@/docs/playgrounds/one-line'
import { OneLinePreview } from '@/pages/one-line-preview'
import { OneLineShowcase } from '@/pages/one-line-showcase'

export function OneLinePage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={oneLinePlayground}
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
