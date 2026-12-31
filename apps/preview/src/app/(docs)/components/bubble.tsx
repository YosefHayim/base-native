// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/bubble.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { bubblePlayground } from '@/docs/playgrounds/chat/bubble'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { BubbleExamples } from '@/examples/chat/bubble-examples'
import { BubbleShowcase } from '@/examples/chat/bubble-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/bubble',
    copy.description,
  )
}

export default function BubblePage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={bubblePlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<BubbleShowcase />}
      title={copy.title}
    >
      <BubbleExamples />
    </ComponentPage>
  )
}
