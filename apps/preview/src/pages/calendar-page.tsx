import copy from '@/copy/calendar.json'
import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { CalendarPreview } from '@/pages/calendar-preview'

export function CalendarPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/calendar"
      reference={{
        apiRows: copy.api,
        apiTitle: en.referenceApi,
        codeSample: copy.codeSample,
        codeTitle: en.referenceCode,
        installCommand: copy.installCommand,
        installTitle: en.referenceInstall,
        manualImport: copy.manualImport,
        manualLead: en.referenceManual,
      }}
      title={copy.title}
    >
      <CalendarPreview />
    </ComponentPage>
  )
}
