// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/file-icon.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { fileIconPlayground } from '@/docs/playgrounds/icons/file-icon'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { FileIconExamples } from '@/examples/icons/file-icon-examples'
import { FileIconShowcase } from '@/examples/icons/file-icon-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/file-icon',
    copy.description,
  )
}

export default function FileIconPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={fileIconPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<FileIconShowcase />}
      title={copy.title}
    >
      <FileIconExamples />
    </ComponentPage>
  )
}
