import copy from '@/copy/trend-line.json'
import { ComponentPage } from '@/docs/component-page'
import { TrendLinePreview } from '@/pages/trend-line-preview'
import { TrendLineShowcase } from '@/pages/trend-line-showcase'

export function TrendLinePage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/trend-line"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<TrendLineShowcase />}
      title={copy.title}
    >
      <TrendLinePreview />
    </ComponentPage>
  )
}
