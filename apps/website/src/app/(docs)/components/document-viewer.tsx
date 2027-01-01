// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { DocumentViewerExamples } from '@/components/media/document-viewer/examples'
import { documentViewerPlayground } from '@/components/media/document-viewer/playground'
import { DocumentViewerShowcase } from '@/components/media/document-viewer/showcase'
import copy from '@/components/media/document-viewer/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
