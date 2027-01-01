// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { EmptyExamples } from '@/components/feedback/empty/examples'
import { emptyPlayground } from '@/components/feedback/empty/playground'
import { EmptyShowcase } from '@/components/feedback/empty/showcase'
import copy from '@/components/feedback/empty/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(copy.title, '/components/empty', copy.description)
}

export default function EmptyPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={emptyPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<EmptyShowcase />}
      title={copy.title}
    >
      <EmptyExamples />
    </ComponentPage>
  )
}
