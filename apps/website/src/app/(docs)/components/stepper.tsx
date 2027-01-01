// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { StepperExamples } from '@/components/navigation/stepper/examples'
import { stepperPlayground } from '@/components/navigation/stepper/playground'
import { StepperShowcase } from '@/components/navigation/stepper/showcase'
import copy from '@/components/navigation/stepper/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/stepper',
    copy.description,
  )
}

export default function StepperPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={stepperPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<StepperShowcase />}
      title={copy.title}
    >
      <StepperExamples />
    </ComponentPage>
  )
}
