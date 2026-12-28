import copy from '@/copy/file-icon.json'
import { ComponentPage } from '@/docs/component-page'
import { fileIconPlayground } from '@/docs/playgrounds/file-icon'
import { FileIconPreview } from '@/pages/file-icon-preview'
import { FileIconShowcase } from '@/pages/file-icon-showcase'

export function FileIconPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={fileIconPlayground}
      previewPath="/preview/file-icon"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<FileIconShowcase />}
      title={copy.title}
    >
      <FileIconPreview />
    </ComponentPage>
  )
}
