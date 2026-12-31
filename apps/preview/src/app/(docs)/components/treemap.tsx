// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/treemap.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { treemapPlayground } from '@/docs/playgrounds/charts/treemap'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { TreemapExamples } from '@/examples/charts/treemap-examples'
import { TreemapShowcase } from '@/examples/charts/treemap-showcase'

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
