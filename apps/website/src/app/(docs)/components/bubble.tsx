// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { BubbleExamples } from '@/components/chat/bubble/examples'
import { bubblePlayground } from '@/components/chat/bubble/playground'
import { BubbleShowcase } from '@/components/chat/bubble/showcase'
import copy from '@/components/chat/bubble/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
