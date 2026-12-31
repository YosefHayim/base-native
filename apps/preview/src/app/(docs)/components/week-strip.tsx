// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/week-strip.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { weekStripPlayground } from '@/docs/playgrounds/dates-and-times/week-strip'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { WeekStripExamples } from '@/examples/dates-and-times/week-strip-examples'
import { WeekStripShowcase } from '@/examples/dates-and-times/week-strip-showcase'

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
