// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { FloatingBubbleExamples } from '@/components/buttons/floating-bubble/examples'
import { floatingBubblePlayground } from '@/components/buttons/floating-bubble/playground'
import { FloatingBubbleShowcase } from '@/components/buttons/floating-bubble/showcase'
import copy from '@/components/buttons/floating-bubble/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/floating-bubble',
    copy.description,
  )
}

export default function FloatingBubblePage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={floatingBubblePlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<FloatingBubbleShowcase />}
      title={copy.title}
    >
      <FloatingBubbleExamples />
    </ComponentPage>
  )
}
