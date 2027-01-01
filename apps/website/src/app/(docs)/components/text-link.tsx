// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { TextLinkExamples } from '@/components/words-and-labels/text-link/examples'
import { textLinkPlayground } from '@/components/words-and-labels/text-link/playground'
import { TextLinkShowcase } from '@/components/words-and-labels/text-link/showcase'
import copy from '@/components/words-and-labels/text-link/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
      <TextLinkExamples />
    </ComponentPage>
  )
}
