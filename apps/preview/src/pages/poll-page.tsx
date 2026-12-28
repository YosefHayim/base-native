import copy from '@/copy/poll.json'
import { ComponentPage } from '@/docs/component-page'
import { pollPlayground } from '@/docs/playgrounds/poll'
import { PollPreview } from '@/pages/poll-preview'
import { PollShowcase } from '@/pages/poll-showcase'

export function PollPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={pollPlayground}
      previewPath="/preview/poll"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<PollShowcase />}
      title={copy.title}
    >
      <PollPreview />
    </ComponentPage>
  )
}
