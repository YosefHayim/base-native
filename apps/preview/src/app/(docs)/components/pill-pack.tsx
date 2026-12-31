// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/pill-pack.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { pillPackPlayground } from '@/docs/playgrounds/play/pill-pack'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { PillPackExamples } from '@/examples/play/pill-pack-examples'
import { PillPackShowcase } from '@/examples/play/pill-pack-showcase'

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
