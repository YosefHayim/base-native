// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { BrandIconExamples } from '@/components/icons/brand-icon/examples'
import { brandIconPlayground } from '@/components/icons/brand-icon/playground'
import { BrandIconShowcase } from '@/components/icons/brand-icon/showcase'
import copy from '@/components/icons/brand-icon/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
