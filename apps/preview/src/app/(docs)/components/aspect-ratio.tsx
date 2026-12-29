import copy from '@/copy/aspect-ratio.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { aspectRatioPlayground } from '@/docs/playgrounds/aspect-ratio'
import { AspectRatioPreview } from '@/pages/aspect-ratio-preview'
import { AspectRatioShowcase } from '@/pages/aspect-ratio-showcase'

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
      <AspectRatioPreview />
    </ComponentPage>
  )
}
