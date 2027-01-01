// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { OneLineExamples } from '@/components/ai/one-line/examples'
import { oneLinePlayground } from '@/components/ai/one-line/playground'
import { OneLineShowcase } from '@/components/ai/one-line/showcase'
import copy from '@/components/ai/one-line/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/one-line',
    copy.description,
  )
}

export default function OneLinePage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={oneLinePlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<OneLineShowcase />}
      title={copy.title}
    >
      <OneLineExamples />
    </ComponentPage>
  )
}
