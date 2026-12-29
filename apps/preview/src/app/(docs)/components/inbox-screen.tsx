import copy from '@/copy/inbox-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { MessagesPhone } from '@/docs/messages-phone'
import { writeControlMetadata } from '@/docs/page-metadata'
import { inboxScreenPlayground } from '@/docs/playgrounds/inbox-screen'
import { describeWords } from '@/docs/screen-words'
import { InboxScreenExamples } from '@/pages/inbox-screen-examples'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/inbox-screen',
    copy.description,
  )
}

export default function InboxScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={inboxScreenPlayground}
      reference={{
        apiRows: [...copy.api, ...describeWords('InboxWords', copy.words)],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<MessagesPhone hint={copy.hint} startsAt="inbox" />}
      title={copy.title}
    >
      <InboxScreenExamples />
    </ComponentPage>
  )
}
