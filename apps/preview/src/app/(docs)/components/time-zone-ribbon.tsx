// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/time-zone-ribbon.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { timeZoneRibbonPlayground } from '@/docs/playgrounds/dates-and-times/time-zone-ribbon'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { TimeZoneRibbonExamples } from '@/examples/dates-and-times/time-zone-ribbon-examples'
import { TimeZoneRibbonShowcase } from '@/examples/dates-and-times/time-zone-ribbon-showcase'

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
