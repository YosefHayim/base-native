// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/brand-icon.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { brandIconPlayground } from '@/docs/playgrounds/icons/brand-icon'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { BrandIconExamples } from '@/examples/icons/brand-icon-examples'
import { BrandIconShowcase } from '@/examples/icons/brand-icon-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/brand-icon',
    copy.description,
  )
}

export default function BrandIconPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={brandIconPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<BrandIconShowcase />}
      title={copy.title}
    >
      <BrandIconExamples />
    </ComponentPage>
  )
}
