import copy from '@/copy/success-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { successScreenPlayground } from '@/docs/playgrounds/success-screen'
import { describeWords } from '@/docs/screen-words'
import { SuccessScreenExamples } from '@/pages/success-screen-examples'
import { SuccessScreenShowcase } from '@/pages/success-screen-showcase'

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
