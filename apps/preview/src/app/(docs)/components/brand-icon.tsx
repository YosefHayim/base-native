import copy from '@/copy/brand-icon.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { brandIconPlayground } from '@/docs/playgrounds/brand-icon'
import { BrandIconPreview } from '@/pages/brand-icon-preview'
import { BrandIconShowcase } from '@/pages/brand-icon-showcase'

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
      <BrandIconPreview />
    </ComponentPage>
  )
}
