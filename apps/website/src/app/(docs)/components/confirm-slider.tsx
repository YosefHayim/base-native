// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { ConfirmSliderExamples } from '@/components/buttons/confirm-slider/examples'
import { confirmSliderPlayground } from '@/components/buttons/confirm-slider/playground'
import { ConfirmSliderShowcase } from '@/components/buttons/confirm-slider/showcase'
import copy from '@/components/buttons/confirm-slider/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
