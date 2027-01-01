// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { DownloadListExamples } from '@/components/feedback/download-list/examples'
import { downloadListPlayground } from '@/components/feedback/download-list/playground'
import { DownloadListShowcase } from '@/components/feedback/download-list/showcase'
import copy from '@/components/feedback/download-list/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
