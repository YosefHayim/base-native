import copy from '@/copy/document-viewer.json'
import { ComponentPage } from '@/docs/component-page'
import { documentViewerPlayground } from '@/docs/playgrounds/document-viewer'
import { DocumentViewerPreview } from '@/pages/document-viewer-preview'
import { DocumentViewerShowcase } from '@/pages/document-viewer-showcase'

export function DocumentViewerPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={documentViewerPlayground}
      previewPath="/preview/document-viewer"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<DocumentViewerShowcase />}
      title={copy.title}
    >
      <DocumentViewerPreview />
    </ComponentPage>
  )
}
