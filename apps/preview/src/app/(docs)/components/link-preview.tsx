// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/link-preview.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { linkPreviewPlayground } from '@/docs/playgrounds/chat/link-preview'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { LinkPreviewExamples } from '@/examples/chat/link-preview-examples'
import { LinkPreviewShowcase } from '@/examples/chat/link-preview-showcase'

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
