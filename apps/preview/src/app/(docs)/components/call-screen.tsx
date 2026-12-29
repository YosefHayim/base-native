import copy from '@/copy/call-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { callScreenPlayground } from '@/docs/playgrounds/call-screen'
import { describeWords } from '@/docs/screen-words'
import { CallScreenExamples } from '@/pages/call-screen-examples'
import { CallScreenShowcase } from '@/pages/call-screen-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/call-screen',
    copy.description,
  )
}

export default function CallScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={callScreenPlayground}
      reference={{
        apiRows: [...copy.api, ...describeWords('CallWords', copy.words)],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<CallScreenShowcase />}
      title={copy.title}
    >
      <CallScreenExamples />
    </ComponentPage>
  )
}
