import copy from '@/copy/document-viewer.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { documentViewerPlayground } from '@/docs/playgrounds/document-viewer'
import { DocumentViewerExamples } from '@/pages/document-viewer-examples'
import { DocumentViewerShowcase } from '@/pages/document-viewer-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/document-viewer',
    copy.description,
  )
}

export default function DocumentViewerPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={documentViewerPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<DocumentViewerShowcase />}
      title={copy.title}
    >
      <DocumentViewerExamples />
    </ComponentPage>
  )
}
