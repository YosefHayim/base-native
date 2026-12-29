import copy from '@/copy/week-strip.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { weekStripPlayground } from '@/docs/playgrounds/week-strip'
import { WeekStripPreview } from '@/pages/week-strip-preview'
import { WeekStripShowcase } from '@/pages/week-strip-showcase'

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
      <WeekStripPreview />
    </ComponentPage>
  )
}
