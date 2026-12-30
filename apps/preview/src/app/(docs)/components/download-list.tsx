// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/download-list.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { downloadListPlayground } from '@/docs/playgrounds/feedback/download-list'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { DownloadListExamples } from '@/examples/feedback/download-list-examples'
import { DownloadListShowcase } from '@/examples/feedback/download-list-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/download-list',
    copy.description,
  )
}

export default function DownloadListPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={downloadListPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<DownloadListShowcase />}
      title={copy.title}
    >
      <DownloadListExamples />
    </ComponentPage>
  )
}
