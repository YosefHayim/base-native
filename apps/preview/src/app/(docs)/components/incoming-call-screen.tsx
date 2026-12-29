import copy from '@/copy/incoming-call-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { MessagesPhone } from '@/docs/messages-phone'
import { writeControlMetadata } from '@/docs/page-metadata'
import { incomingCallScreenPlayground } from '@/docs/playgrounds/incoming-call-screen'
import { describeWords } from '@/docs/screen-words'
import { IncomingCallScreenExamples } from '@/pages/incoming-call-screen-examples'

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
