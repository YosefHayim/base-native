// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/confirm-slider.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { confirmSliderPlayground } from '@/docs/playgrounds/buttons/confirm-slider'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { ConfirmSliderExamples } from '@/examples/buttons/confirm-slider-examples'
import { ConfirmSliderShowcase } from '@/examples/buttons/confirm-slider-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/confirm-slider',
    copy.description,
  )
}

export default function ConfirmSliderPage() {
  return (
    <ComponentPage
      answers={copy.answers}
      description={copy.description}
      playground={confirmSliderPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ConfirmSliderShowcase />}
      title={copy.title}
    >
      <ConfirmSliderExamples />
    </ComponentPage>
  )
}
