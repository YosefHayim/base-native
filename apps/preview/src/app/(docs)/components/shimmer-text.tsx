import copy from '@/copy/shimmer-text.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { shimmerTextPlayground } from '@/docs/playgrounds/shimmer-text'
import { ShimmerTextExamples } from '@/pages/shimmer-text-examples'
import { ShimmerTextShowcase } from '@/pages/shimmer-text-showcase'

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
