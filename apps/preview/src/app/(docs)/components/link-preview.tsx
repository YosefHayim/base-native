import copy from '@/copy/link-preview.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { linkPreviewPlayground } from '@/docs/playgrounds/link-preview'
import { LinkPreviewExamples } from '@/pages/link-preview-examples'
import { LinkPreviewShowcase } from '@/pages/link-preview-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/link-preview',
    copy.description,
  )
}

export default function LinkPreviewPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={linkPreviewPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<LinkPreviewShowcase />}
      title={copy.title}
    >
      <LinkPreviewExamples />
    </ComponentPage>
  )
}
