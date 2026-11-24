import { ComponentPage } from '@/docs/component-page'
import { CalendarPreview } from '@/pages/calendar-preview'

import copy from '@/copy/calendar.json'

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
