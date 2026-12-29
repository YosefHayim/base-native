import copy from '@/copy/treemap.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { treemapPlayground } from '@/docs/playgrounds/treemap'
import { TreemapExamples } from '@/pages/treemap-examples'
import { TreemapShowcase } from '@/pages/treemap-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/treemap',
    copy.description,
  )
}

export default function TreemapPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={treemapPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<TreemapShowcase />}
      title={copy.title}
    >
      <TreemapExamples />
    </ComponentPage>
  )
}
