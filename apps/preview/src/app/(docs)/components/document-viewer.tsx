// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/document-viewer.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { documentViewerPlayground } from '@/docs/playgrounds/media/document-viewer'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { DocumentViewerExamples } from '@/examples/media/document-viewer-examples'
import { DocumentViewerShowcase } from '@/examples/media/document-viewer-showcase'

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
