// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { FileIconExamples } from '@/components/icons/file-icon/examples'
import { fileIconPlayground } from '@/components/icons/file-icon/playground'
import { FileIconShowcase } from '@/components/icons/file-icon/showcase'
import copy from '@/components/icons/file-icon/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
