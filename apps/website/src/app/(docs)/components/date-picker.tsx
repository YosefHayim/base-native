// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import copy from '@/copy/date-picker.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { datePickerPlayground } from '@/docs/playgrounds/dates-and-times/date-picker'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { DatePickerExamples } from '@/examples/dates-and-times/date-picker-examples'
import { DatePickerShowcase } from '@/examples/dates-and-times/date-picker-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/date-picker',
    copy.description,
  )
}

export default function DatePickerPage() {
  return (
    <ComponentPage
      answers={copy.answers}
      askedQuestions={copy.askedQuestions}
      description={copy.description}
      playground={datePickerPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<DatePickerShowcase />}
      title={copy.title}
    >
      <DatePickerExamples />
    </ComponentPage>
  )
}
