// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { PollExamples } from '@/components/choices/poll/examples'
import { pollPlayground } from '@/components/choices/poll/playground'
import { PollShowcase } from '@/components/choices/poll/showcase'
import copy from '@/components/choices/poll/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(copy.title, '/components/poll', copy.description)
}

export default function PollPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={pollPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<PollShowcase />}
      title={copy.title}
    >
      <PollExamples />
    </ComponentPage>
  )
}
