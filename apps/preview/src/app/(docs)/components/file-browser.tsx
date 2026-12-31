// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/file-browser.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { fileBrowserPlayground } from '@/docs/playgrounds/lists-and-tables/file-browser'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { FileBrowserExamples } from '@/examples/lists-and-tables/file-browser-examples'
import { FileBrowserShowcase } from '@/examples/lists-and-tables/file-browser-showcase'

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
