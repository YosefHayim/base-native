import { SuccessScreenExamples } from '@/components/screens/success-screen/examples'
import { successScreenPlayground } from '@/components/screens/success-screen/playground'
import { SuccessScreenShowcase } from '@/components/screens/success-screen/showcase'
import copy from '@/components/screens/success-screen/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { describeWords } from '@/docs/component-page/screen-words'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/success-screen',
    copy.description,
  )
}

export default function SuccessScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={successScreenPlayground}
      reference={{
        apiRows: [...copy.api, ...describeWords('SuccessWords', copy.words)],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<SuccessScreenShowcase />}
      title={copy.title}
    >
      <SuccessScreenExamples />
    </ComponentPage>
  )
}
