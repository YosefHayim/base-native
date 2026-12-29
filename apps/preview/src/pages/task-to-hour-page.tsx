import copy from '@/copy/task-to-hour.json'
import { ComponentPage } from '@/docs/component-page'
import { taskToHourPlayground } from '@/docs/playgrounds/task-to-hour'
import { TaskToHourPreview } from '@/pages/task-to-hour-preview'
import { TaskToHourShowcase } from '@/pages/task-to-hour-showcase'

export function TaskToHourPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={taskToHourPlayground}
      previewPath="/preview/task-to-hour"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<TaskToHourShowcase />}
      title={copy.title}
    >
      <TaskToHourPreview />
    </ComponentPage>
  )
}
