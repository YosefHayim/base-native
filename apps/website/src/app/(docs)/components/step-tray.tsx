// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { StepTrayExamples } from '@/components/overlays/step-tray/examples'
import { stepTrayPlayground } from '@/components/overlays/step-tray/playground'
import { StepTrayShowcase } from '@/components/overlays/step-tray/showcase'
import copy from '@/components/overlays/step-tray/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
      <StepTrayExamples />
    </ComponentPage>
  )
}
