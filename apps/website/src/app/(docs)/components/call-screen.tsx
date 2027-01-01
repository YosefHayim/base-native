import copy from '@/copy/call-screen.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { describeWords } from '@/docs/component-page/screen-words'
import { callScreenPlayground } from '@/docs/playgrounds/screens/call-screen'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { CallScreenExamples } from '@/examples/screens/call-screen-examples'
import { CallScreenShowcase } from '@/examples/screens/call-screen-showcase'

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
