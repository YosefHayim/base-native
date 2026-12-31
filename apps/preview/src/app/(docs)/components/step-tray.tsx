// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/step-tray.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { stepTrayPlayground } from '@/docs/playgrounds/overlays/step-tray'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { StepTrayExamples } from '@/examples/overlays/step-tray-examples'
import { StepTrayShowcase } from '@/examples/overlays/step-tray-showcase'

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
