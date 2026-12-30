// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/file-upload.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { fileUploadPlayground } from '@/docs/playgrounds/media/file-upload'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { FileUploadExamples } from '@/examples/media/file-upload-examples'
import { FileUploadShowcase } from '@/examples/media/file-upload-showcase'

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
