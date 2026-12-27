import copy from '@/copy/file-browser.json'
import { ComponentPage } from '@/docs/component-page'
import { FileBrowserPreview } from '@/pages/file-browser-preview'
import { FileBrowserShowcase } from '@/pages/file-browser-showcase'

export function FileBrowserPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/file-browser"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<FileBrowserShowcase />}
      title={copy.title}
    >
      <FileBrowserPreview />
    </ComponentPage>
  )
}
