// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { AspectRatioExamples } from '@/components/layout/aspect-ratio/examples'
import { aspectRatioPlayground } from '@/components/layout/aspect-ratio/playground'
import { AspectRatioShowcase } from '@/components/layout/aspect-ratio/showcase'
import copy from '@/components/layout/aspect-ratio/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/aspect-ratio',
    copy.description,
  )
}

export default function AspectRatioPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={aspectRatioPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<AspectRatioShowcase />}
      title={copy.title}
    >
      <AspectRatioExamples />
    </ComponentPage>
  )
}
