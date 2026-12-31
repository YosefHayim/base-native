// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/text-link.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { textLinkPlayground } from '@/docs/playgrounds/words-and-labels/text-link'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { TextLinkExamples } from '@/examples/words-and-labels/text-link-examples'
import { TextLinkShowcase } from '@/examples/words-and-labels/text-link-showcase'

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
