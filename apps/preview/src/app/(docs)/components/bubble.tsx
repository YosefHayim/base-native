import copy from '@/copy/bubble.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { bubblePlayground } from '@/docs/playgrounds/bubble'
import { BubbleExamples } from '@/pages/bubble-examples'
import { BubbleShowcase } from '@/pages/bubble-showcase'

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
