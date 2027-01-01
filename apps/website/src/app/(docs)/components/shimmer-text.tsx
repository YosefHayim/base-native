// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { ShimmerTextExamples } from '@/components/motion/shimmer-text/examples'
import { shimmerTextPlayground } from '@/components/motion/shimmer-text/playground'
import { ShimmerTextShowcase } from '@/components/motion/shimmer-text/showcase'
import copy from '@/components/motion/shimmer-text/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/shimmer-text',
    copy.description,
  )
}

export default function ShimmerTextPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={shimmerTextPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ShimmerTextShowcase />}
      title={copy.title}
    >
      <ShimmerTextExamples />
    </ComponentPage>
  )
}
