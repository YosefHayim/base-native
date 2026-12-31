// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/stepper.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { stepperPlayground } from '@/docs/playgrounds/navigation/stepper'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { StepperExamples } from '@/examples/navigation/stepper-examples'
import { StepperShowcase } from '@/examples/navigation/stepper-showcase'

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
