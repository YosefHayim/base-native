import copy from '@/copy/bars-with-line.json'
import { ComponentPage } from '@/docs/component-page'
import { barsWithLinePlayground } from '@/docs/playgrounds/bars-with-line'
import { BarsWithLinePreview } from '@/pages/bars-with-line-preview'
import { BarsWithLineShowcase } from '@/pages/bars-with-line-showcase'

export function BarsWithLinePage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={barsWithLinePlayground}
      previewPath="/preview/bars-with-line"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<BarsWithLineShowcase />}
      title={copy.title}
    >
      <BarsWithLinePreview />
    </ComponentPage>
  )
}
