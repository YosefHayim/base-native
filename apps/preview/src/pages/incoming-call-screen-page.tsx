import copy from '@/copy/incoming-call-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { MessagesPhone } from '@/docs/messages-phone'
import { incomingCallScreenPlayground } from '@/docs/playgrounds/incoming-call-screen'
import { describeWords } from '@/docs/screen-words'

import { IncomingCallScreenPreview } from './incoming-call-screen-preview'

export function IncomingCallScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={incomingCallScreenPlayground}
      previewPath="/preview/incoming-call-screen"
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
      <IncomingCallScreenPreview />
    </ComponentPage>
  )
}
