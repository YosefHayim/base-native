// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/entrance.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { entrancePlayground } from '@/docs/playgrounds/motion/entrance'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { EntranceExamples } from '@/examples/motion/entrance-examples'
import { EntranceShowcase } from '@/examples/motion/entrance-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/entrance',
    copy.description,
  )
}

export default function EntrancePage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={entrancePlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<EntranceShowcase />}
      title={copy.title}
    >
      <EntranceExamples />
    </ComponentPage>
  )
}
