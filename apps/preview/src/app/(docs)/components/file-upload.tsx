import copy from '@/copy/file-upload.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { fileUploadPlayground } from '@/docs/playgrounds/file-upload'
import { FileUploadExamples } from '@/pages/file-upload-examples'
import { FileUploadShowcase } from '@/pages/file-upload-showcase'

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
