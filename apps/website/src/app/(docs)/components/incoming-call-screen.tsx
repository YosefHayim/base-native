import copy from '@/copy/incoming-call-screen.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { describeWords } from '@/docs/component-page/screen-words'
import { incomingCallScreenPlayground } from '@/docs/playgrounds/screens/incoming-call-screen'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { MessagesPhone } from '@/docs/stages/messages-phone'
import { IncomingCallScreenExamples } from '@/examples/screens/incoming-call-screen-examples'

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
