// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { WeekStripExamples } from '@/components/dates-and-times/week-strip/examples'
import { weekStripPlayground } from '@/components/dates-and-times/week-strip/playground'
import { WeekStripShowcase } from '@/components/dates-and-times/week-strip/showcase'
import copy from '@/components/dates-and-times/week-strip/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/week-strip',
    copy.description,
  )
}

export default function WeekStripPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={weekStripPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<WeekStripShowcase />}
      title={copy.title}
    >
      <WeekStripExamples />
    </ComponentPage>
  )
}
