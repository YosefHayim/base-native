import copy from '@/copy/stepper.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { stepperPlayground } from '@/docs/playgrounds/stepper'
import { StepperExamples } from '@/pages/stepper-examples'
import { StepperShowcase } from '@/pages/stepper-showcase'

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
