// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/shimmer-text.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { shimmerTextPlayground } from '@/docs/playgrounds/motion/shimmer-text'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { ShimmerTextExamples } from '@/examples/motion/shimmer-text-examples'
import { ShimmerTextShowcase } from '@/examples/motion/shimmer-text-showcase'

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
