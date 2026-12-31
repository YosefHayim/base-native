// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/featured-icon.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { featuredIconPlayground } from '@/docs/playgrounds/icons/featured-icon'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { FeaturedIconExamples } from '@/examples/icons/featured-icon-examples'
import { FeaturedIconShowcase } from '@/examples/icons/featured-icon-showcase'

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
