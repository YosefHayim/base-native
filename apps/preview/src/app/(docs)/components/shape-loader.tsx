// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/shape-loader.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { shapeLoaderPlayground } from '@/docs/playgrounds/feedback/shape-loader'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { ShapeLoaderExamples } from '@/examples/feedback/shape-loader-examples'
import { ShapeLoaderShowcase } from '@/examples/feedback/shape-loader-showcase'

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
