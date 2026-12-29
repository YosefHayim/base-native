import copy from '@/copy/floating-bubble.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { floatingBubblePlayground } from '@/docs/playgrounds/floating-bubble'
import { FloatingBubbleExamples } from '@/pages/floating-bubble-examples'
import { FloatingBubbleShowcase } from '@/pages/floating-bubble-showcase'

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
