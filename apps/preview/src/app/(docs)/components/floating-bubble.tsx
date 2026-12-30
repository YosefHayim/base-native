// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/floating-bubble.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { floatingBubblePlayground } from '@/docs/playgrounds/buttons/floating-bubble'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { FloatingBubbleExamples } from '@/examples/buttons/floating-bubble-examples'
import { FloatingBubbleShowcase } from '@/examples/buttons/floating-bubble-showcase'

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
