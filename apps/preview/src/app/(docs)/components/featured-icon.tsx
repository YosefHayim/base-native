import copy from '@/copy/featured-icon.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { featuredIconPlayground } from '@/docs/playgrounds/featured-icon'
import { FeaturedIconExamples } from '@/pages/featured-icon-examples'
import { FeaturedIconShowcase } from '@/pages/featured-icon-showcase'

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
