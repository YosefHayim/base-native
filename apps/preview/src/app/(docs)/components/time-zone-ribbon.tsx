import copy from '@/copy/time-zone-ribbon.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { timeZoneRibbonPlayground } from '@/docs/playgrounds/time-zone-ribbon'
import { TimeZoneRibbonExamples } from '@/pages/time-zone-ribbon-examples'
import { TimeZoneRibbonShowcase } from '@/pages/time-zone-ribbon-showcase'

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
