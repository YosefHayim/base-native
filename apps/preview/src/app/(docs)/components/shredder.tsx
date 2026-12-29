import copy from '@/copy/shredder.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { shredderPlayground } from '@/docs/playgrounds/shredder'
import { ShredderPreview } from '@/pages/shredder-preview'
import { ShredderShowcase } from '@/pages/shredder-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/shredder',
    copy.description,
  )
}

export default function ShredderPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={shredderPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ShredderShowcase />}
      title={copy.title}
    >
      <ShredderPreview />
    </ComponentPage>
  )
}
