import copy from '@/copy/text-link.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { textLinkPlayground } from '@/docs/playgrounds/text-link'
import { TextLinkPreview } from '@/pages/text-link-preview'
import { TextLinkShowcase } from '@/pages/text-link-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/text-link',
    copy.description,
  )
}

export default function TextLinkPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={textLinkPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<TextLinkShowcase />}
      title={copy.title}
    >
      <TextLinkPreview />
    </ComponentPage>
  )
}
