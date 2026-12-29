import copy from '@/copy/file-browser.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { fileBrowserPlayground } from '@/docs/playgrounds/file-browser'
import { FileBrowserExamples } from '@/pages/file-browser-examples'
import { FileBrowserShowcase } from '@/pages/file-browser-showcase'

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
