import copy from '@/copy/treemap.json'
import { ComponentPage } from '@/docs/component-page'
import { treemapPlayground } from '@/docs/playgrounds/treemap'
import { TreemapPreview } from '@/pages/treemap-preview'
import { TreemapShowcase } from '@/pages/treemap-showcase'

export function TreemapPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={treemapPlayground}
      previewPath="/preview/treemap"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<TreemapShowcase />}
      title={copy.title}
    >
      <TreemapPreview />
    </ComponentPage>
  )
}
