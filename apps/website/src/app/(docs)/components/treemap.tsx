// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { TreemapExamples } from '@/components/charts/treemap/examples'
import { treemapPlayground } from '@/components/charts/treemap/playground'
import { TreemapShowcase } from '@/components/charts/treemap/showcase'
import copy from '@/components/charts/treemap/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
