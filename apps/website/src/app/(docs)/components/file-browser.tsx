// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { FileBrowserExamples } from '@/components/lists-and-tables/file-browser/examples'
import { fileBrowserPlayground } from '@/components/lists-and-tables/file-browser/playground'
import { FileBrowserShowcase } from '@/components/lists-and-tables/file-browser/showcase'
import copy from '@/components/lists-and-tables/file-browser/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/file-browser',
    copy.description,
  )
}

export default function FileBrowserPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={fileBrowserPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<FileBrowserShowcase />}
      title={copy.title}
    >
      <FileBrowserExamples />
    </ComponentPage>
  )
}
