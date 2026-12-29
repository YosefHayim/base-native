import copy from '@/copy/shape-loader.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { shapeLoaderPlayground } from '@/docs/playgrounds/shape-loader'
import { ShapeLoaderExamples } from '@/pages/shape-loader-examples'
import { ShapeLoaderShowcase } from '@/pages/shape-loader-showcase'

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
