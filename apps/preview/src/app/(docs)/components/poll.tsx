// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/poll.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { pollPlayground } from '@/docs/playgrounds/choices/poll'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { PollExamples } from '@/examples/choices/poll-examples'
import { PollShowcase } from '@/examples/choices/poll-showcase'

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
