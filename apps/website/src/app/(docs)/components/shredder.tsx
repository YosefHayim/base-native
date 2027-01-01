// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { ShredderExamples } from '@/components/play/shredder/examples'
import { shredderPlayground } from '@/components/play/shredder/playground'
import { ShredderShowcase } from '@/components/play/shredder/showcase'
import copy from '@/components/play/shredder/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
      <ShredderExamples />
    </ComponentPage>
  )
}
