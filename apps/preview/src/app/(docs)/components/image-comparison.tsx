// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/image-comparison.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { imageComparisonPlayground } from '@/docs/playgrounds/media/image-comparison'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { ImageComparisonExamples } from '@/examples/media/image-comparison-examples'
import { ImageComparisonShowcase } from '@/examples/media/image-comparison-showcase'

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
