// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { FileUploadExamples } from '@/components/media/file-upload/examples'
import { fileUploadPlayground } from '@/components/media/file-upload/playground'
import { FileUploadShowcase } from '@/components/media/file-upload/showcase'
import copy from '@/components/media/file-upload/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/file-upload',
    copy.description,
  )
}

export default function FileUploadPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={fileUploadPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<FileUploadShowcase />}
      title={copy.title}
    >
      <FileUploadExamples />
    </ComponentPage>
  )
}
