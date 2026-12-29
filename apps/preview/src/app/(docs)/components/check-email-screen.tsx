import copy from '@/copy/check-email-screen.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { describeWords } from '@/docs/component-page/screen-words'
import { checkEmailScreenPlayground } from '@/docs/playgrounds/screens/check-email-screen'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { CheckEmailScreenExamples } from '@/examples/screens/check-email-screen-examples'
import { CheckEmailScreenShowcase } from '@/examples/screens/check-email-screen-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/check-email-screen',
    copy.description,
  )
}

export default function CheckEmailScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={checkEmailScreenPlayground}
      reference={{
        apiRows: [...copy.api, ...describeWords('CheckEmailWords', copy.words)],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<CheckEmailScreenShowcase />}
      title={copy.title}
    >
      <CheckEmailScreenExamples />
    </ComponentPage>
  )
}
