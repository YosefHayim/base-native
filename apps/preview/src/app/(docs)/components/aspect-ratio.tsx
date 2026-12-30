// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/aspect-ratio.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { aspectRatioPlayground } from '@/docs/playgrounds/layout/aspect-ratio'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { AspectRatioExamples } from '@/examples/layout/aspect-ratio-examples'
import { AspectRatioShowcase } from '@/examples/layout/aspect-ratio-showcase'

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
