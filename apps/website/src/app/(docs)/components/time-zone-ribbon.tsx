// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { TimeZoneRibbonExamples } from '@/components/dates-and-times/time-zone-ribbon/examples'
import { timeZoneRibbonPlayground } from '@/components/dates-and-times/time-zone-ribbon/playground'
import { TimeZoneRibbonShowcase } from '@/components/dates-and-times/time-zone-ribbon/showcase'
import copy from '@/components/dates-and-times/time-zone-ribbon/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/time-zone-ribbon',
    copy.description,
  )
}

export default function TimeZoneRibbonPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={timeZoneRibbonPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<TimeZoneRibbonShowcase />}
      title={copy.title}
    >
      <TimeZoneRibbonExamples />
    </ComponentPage>
  )
}
