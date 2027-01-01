// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { ImageComparisonExamples } from '@/components/media/image-comparison/examples'
import { imageComparisonPlayground } from '@/components/media/image-comparison/playground'
import { ImageComparisonShowcase } from '@/components/media/image-comparison/showcase'
import copy from '@/components/media/image-comparison/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
