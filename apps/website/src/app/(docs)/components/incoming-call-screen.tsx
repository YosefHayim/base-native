import { IncomingCallScreenExamples } from '@/components/screens/incoming-call-screen/examples'
import { incomingCallScreenPlayground } from '@/components/screens/incoming-call-screen/playground'
import copy from '@/components/screens/incoming-call-screen/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { describeWords } from '@/docs/component-page/screen-words'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { MessagesPhone } from '@/docs/stages/messages-phone'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/incoming-call-screen',
    copy.description,
  )
}

export default function IncomingCallScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={incomingCallScreenPlayground}
      reference={{
        apiRows: [
          ...copy.api,
          ...describeWords('IncomingCallWords', copy.words),
        ],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<MessagesPhone hint={copy.hint} startsAt="incoming-call" />}
      title={copy.title}
    >
      <IncomingCallScreenExamples />
    </ComponentPage>
  )
}
