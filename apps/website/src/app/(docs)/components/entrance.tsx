// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { EntranceExamples } from '@/components/motion/entrance/examples'
import { entrancePlayground } from '@/components/motion/entrance/playground'
import { EntranceShowcase } from '@/components/motion/entrance/showcase'
import copy from '@/components/motion/entrance/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
