import copy from '@/copy/message-scroller.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { messageScrollerPlayground } from '@/docs/playgrounds/message-scroller'
import { MessageScrollerExamples } from '@/pages/message-scroller-examples'
import { MessageScrollerShowcase } from '@/pages/message-scroller-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/message-scroller',
    copy.description,
  )
}

export default function MessageScrollerPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={messageScrollerPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<MessageScrollerShowcase />}
      title={copy.title}
    >
      <MessageScrollerExamples />
    </ComponentPage>
  )
}
