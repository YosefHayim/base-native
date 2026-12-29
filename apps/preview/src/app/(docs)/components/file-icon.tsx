import copy from '@/copy/file-icon.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { fileIconPlayground } from '@/docs/playgrounds/file-icon'
import { FileIconExamples } from '@/pages/file-icon-examples'
import { FileIconShowcase } from '@/pages/file-icon-showcase'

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
