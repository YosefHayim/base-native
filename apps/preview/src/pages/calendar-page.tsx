import copy from '@/copy/calendar.json'
import { ComponentPage } from '@/docs/component-page'
import { CalendarPreview } from '@/pages/calendar-preview'

export function CalendarPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/calendar"
      title={copy.title}
    >
      <CalendarPreview />
    </ComponentPage>
  )
}
