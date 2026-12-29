import copy from '@/copy/step-tray.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { stepTrayPlayground } from '@/docs/playgrounds/step-tray'
import { StepTrayPreview } from '@/pages/step-tray-preview'
import { StepTrayShowcase } from '@/pages/step-tray-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/step-tray',
    copy.description,
  )
}

export default function StepTrayPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={stepTrayPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<StepTrayShowcase />}
      title={copy.title}
    >
      <StepTrayPreview />
    </ComponentPage>
  )
}
