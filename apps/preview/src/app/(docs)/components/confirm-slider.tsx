import copy from '@/copy/confirm-slider.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { confirmSliderPlayground } from '@/docs/playgrounds/confirm-slider'
import { ConfirmSliderExamples } from '@/pages/confirm-slider-examples'
import { ConfirmSliderShowcase } from '@/pages/confirm-slider-showcase'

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
