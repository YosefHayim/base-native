// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { ShapeLoaderExamples } from '@/components/feedback/shape-loader/examples'
import { shapeLoaderPlayground } from '@/components/feedback/shape-loader/playground'
import { ShapeLoaderShowcase } from '@/components/feedback/shape-loader/showcase'
import copy from '@/components/feedback/shape-loader/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/shape-loader',
    copy.description,
  )
}

export default function ShapeLoaderPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={shapeLoaderPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ShapeLoaderShowcase />}
      title={copy.title}
    >
      <ShapeLoaderExamples />
    </ComponentPage>
  )
}
