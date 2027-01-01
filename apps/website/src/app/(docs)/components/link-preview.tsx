// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { LinkPreviewExamples } from '@/components/chat/link-preview/examples'
import { linkPreviewPlayground } from '@/components/chat/link-preview/playground'
import { LinkPreviewShowcase } from '@/components/chat/link-preview/showcase'
import copy from '@/components/chat/link-preview/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
