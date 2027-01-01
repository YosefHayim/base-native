// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { FeaturedIconExamples } from '@/components/icons/featured-icon/examples'
import { featuredIconPlayground } from '@/components/icons/featured-icon/playground'
import { FeaturedIconShowcase } from '@/components/icons/featured-icon/showcase'
import copy from '@/components/icons/featured-icon/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/featured-icon',
    copy.description,
  )
}

export default function FeaturedIconPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={featuredIconPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<FeaturedIconShowcase />}
      title={copy.title}
    >
      <FeaturedIconExamples />
    </ComponentPage>
  )
}
