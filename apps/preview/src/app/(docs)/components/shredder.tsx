// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/shredder.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { shredderPlayground } from '@/docs/playgrounds/play/shredder'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { ShredderExamples } from '@/examples/play/shredder-examples'
import { ShredderShowcase } from '@/examples/play/shredder-showcase'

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
