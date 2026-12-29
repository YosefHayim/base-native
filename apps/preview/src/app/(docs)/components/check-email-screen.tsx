import copy from '@/copy/check-email-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { checkEmailScreenPlayground } from '@/docs/playgrounds/check-email-screen'
import { describeWords } from '@/docs/screen-words'
import { CheckEmailScreenPreview } from '@/pages/check-email-screen-preview'
import { CheckEmailScreenShowcase } from '@/pages/check-email-screen-showcase'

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
      <CheckEmailScreenPreview />
    </ComponentPage>
  )
}
