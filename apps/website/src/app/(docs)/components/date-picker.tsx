// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { DatePickerExamples } from '@/components/dates-and-times/date-picker/examples'
import { datePickerPlayground } from '@/components/dates-and-times/date-picker/playground'
import { DatePickerShowcase } from '@/components/dates-and-times/date-picker/showcase'
import copy from '@/components/dates-and-times/date-picker/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
