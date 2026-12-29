import copy from '@/copy/image-comparison.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { imageComparisonPlayground } from '@/docs/playgrounds/image-comparison'
import { ImageComparisonExamples } from '@/pages/image-comparison-examples'
import { ImageComparisonShowcase } from '@/pages/image-comparison-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/image-comparison',
    copy.description,
  )
}

export default function ImageComparisonPage() {
  return (
    <ComponentPage
      answers={copy.answers}
      description={copy.description}
      playground={imageComparisonPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ImageComparisonShowcase />}
      title={copy.title}
    >
      <ImageComparisonExamples />
    </ComponentPage>
  )
}
