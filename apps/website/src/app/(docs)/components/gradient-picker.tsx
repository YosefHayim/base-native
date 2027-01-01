// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { GradientPickerExamples } from '@/components/choices/gradient-picker/examples'
import { gradientPickerPlayground } from '@/components/choices/gradient-picker/playground'
import { GradientPickerShowcase } from '@/components/choices/gradient-picker/showcase'
import copy from '@/components/choices/gradient-picker/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/gradient-picker',
    copy.description,
  )
}

export default function GradientPickerPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={gradientPickerPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<GradientPickerShowcase />}
      title={copy.title}
    >
      <GradientPickerExamples />
    </ComponentPage>
  )
}
