import copy from '@/copy/success-screen.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { describeWords } from '@/docs/component-page/screen-words'
import { successScreenPlayground } from '@/docs/playgrounds/screens/success-screen'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { SuccessScreenExamples } from '@/examples/screens/success-screen-examples'
import { SuccessScreenShowcase } from '@/examples/screens/success-screen-showcase'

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
