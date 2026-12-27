import copy from '@/copy/shape-loader.json'
import { ComponentPage } from '@/docs/component-page'
import { ShapeLoaderPreview } from '@/pages/shape-loader-preview'
import { ShapeLoaderShowcase } from '@/pages/shape-loader-showcase'

export function ShapeLoaderPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/shape-loader"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ShapeLoaderShowcase />}
      title={copy.title}
    >
      <ShapeLoaderPreview />
    </ComponentPage>
  )
}
