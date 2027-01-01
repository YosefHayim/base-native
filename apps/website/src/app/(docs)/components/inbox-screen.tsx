import { InboxScreenExamples } from '@/components/screens/inbox-screen/examples'
import { inboxScreenPlayground } from '@/components/screens/inbox-screen/playground'
import copy from '@/components/screens/inbox-screen/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { describeWords } from '@/docs/component-page/screen-words'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { MessagesPhone } from '@/docs/stages/messages-phone'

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
