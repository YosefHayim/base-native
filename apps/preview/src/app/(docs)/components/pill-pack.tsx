import copy from '@/copy/pill-pack.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { pillPackPlayground } from '@/docs/playgrounds/pill-pack'
import { PillPackExamples } from '@/pages/pill-pack-examples'
import { PillPackShowcase } from '@/pages/pill-pack-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/pill-pack',
    copy.description,
  )
}

export default function PillPackPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={pillPackPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<PillPackShowcase />}
      title={copy.title}
    >
      <PillPackExamples />
    </ComponentPage>
  )
}
