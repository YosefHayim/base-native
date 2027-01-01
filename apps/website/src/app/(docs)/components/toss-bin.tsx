// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { TossBinExamples } from '@/components/play/toss-bin/examples'
import { tossBinPlayground } from '@/components/play/toss-bin/playground'
import { TossBinShowcase } from '@/components/play/toss-bin/showcase'
import copy from '@/components/play/toss-bin/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/toss-bin',
    copy.description,
  )
}

export default function TossBinPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={tossBinPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<TossBinShowcase />}
      title={copy.title}
    >
      <TossBinExamples />
    </ComponentPage>
  )
}
