import { CallScreenExamples } from '@/components/screens/call-screen/examples'
import { callScreenPlayground } from '@/components/screens/call-screen/playground'
import { CallScreenShowcase } from '@/components/screens/call-screen/showcase'
import copy from '@/components/screens/call-screen/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { describeWords } from '@/docs/component-page/screen-words'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
