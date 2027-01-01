import { CheckEmailScreenExamples } from '@/components/screens/check-email-screen/examples'
import { checkEmailScreenPlayground } from '@/components/screens/check-email-screen/playground'
import { CheckEmailScreenShowcase } from '@/components/screens/check-email-screen/showcase'
import copy from '@/components/screens/check-email-screen/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { describeWords } from '@/docs/component-page/screen-words'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
