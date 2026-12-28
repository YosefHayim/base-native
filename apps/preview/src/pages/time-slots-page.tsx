import copy from '@/copy/time-slots.json'
import { ComponentPage } from '@/docs/component-page'
import { timeSlotsPlayground } from '@/docs/playgrounds/time-slots'
import { TimeSlotsPreview } from '@/pages/time-slots-preview'
import { TimeSlotsShowcase } from '@/pages/time-slots-showcase'

export function TimeSlotsPage() {
  return (
    <ComponentPage
      answers={copy.answers}
      description={copy.description}
      playground={timeSlotsPlayground}
      previewPath="/preview/time-slots"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<TimeSlotsShowcase />}
      title={copy.title}
    >
      <TimeSlotsPreview />
    </ComponentPage>
  )
}
