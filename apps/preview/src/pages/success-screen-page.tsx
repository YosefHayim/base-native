import copy from '@/copy/success-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { successScreenPlayground } from '@/docs/playgrounds/success-screen'
import { describeWords } from '@/docs/screen-words'
import { SuccessScreenShowcase } from '@/pages/success-screen-showcase'
import { SuccessScreenPreview } from './success-screen-preview'

export function SuccessScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={successScreenPlayground}
      previewPath="/preview/success-screen"
      reference={{
        apiRows: [...copy.api, ...describeWords('SuccessWords', copy.words)],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<SuccessScreenShowcase />}
      title={copy.title}
    >
      <SuccessScreenPreview />
    </ComponentPage>
  )
}
