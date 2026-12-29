import copy from '@/copy/check-email-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { checkEmailScreenPlayground } from '@/docs/playgrounds/check-email-screen'
import { describeWords } from '@/docs/screen-words'
import { CheckEmailScreenShowcase } from '@/pages/check-email-screen-showcase'
import { CheckEmailScreenPreview } from './check-email-screen-preview'

export function CheckEmailScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={checkEmailScreenPlayground}
      previewPath="/preview/check-email-screen"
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
