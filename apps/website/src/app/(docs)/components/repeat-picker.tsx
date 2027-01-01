// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { RepeatPickerExamples } from '@/components/dates-and-times/repeat-picker/examples'
import { repeatPickerPlayground } from '@/components/dates-and-times/repeat-picker/playground'
import { RepeatPickerShowcase } from '@/components/dates-and-times/repeat-picker/showcase'
import copy from '@/components/dates-and-times/repeat-picker/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/repeat-picker',
    copy.description,
  )
}

export default function RepeatPickerPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={repeatPickerPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<RepeatPickerShowcase />}
      title={copy.title}
    >
      <RepeatPickerExamples />
    </ComponentPage>
  )
}
