import copy from '@/copy/poll.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { pollPlayground } from '@/docs/playgrounds/poll'
import { PollExamples } from '@/pages/poll-examples'
import { PollShowcase } from '@/pages/poll-showcase'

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
