// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/toss-bin.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { tossBinPlayground } from '@/docs/playgrounds/play/toss-bin'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { TossBinExamples } from '@/examples/play/toss-bin-examples'
import { TossBinShowcase } from '@/examples/play/toss-bin-showcase'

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
