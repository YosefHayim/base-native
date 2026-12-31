// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/repeat-picker.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { repeatPickerPlayground } from '@/docs/playgrounds/dates-and-times/repeat-picker'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { RepeatPickerExamples } from '@/examples/dates-and-times/repeat-picker-examples'
import { RepeatPickerShowcase } from '@/examples/dates-and-times/repeat-picker-showcase'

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
