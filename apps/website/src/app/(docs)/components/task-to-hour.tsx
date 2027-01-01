// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { TaskToHourExamples } from '@/components/dates-and-times/task-to-hour/examples'
import { taskToHourPlayground } from '@/components/dates-and-times/task-to-hour/playground'
import { TaskToHourShowcase } from '@/components/dates-and-times/task-to-hour/showcase'
import copy from '@/components/dates-and-times/task-to-hour/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/task-to-hour',
    copy.description,
  )
}

export default function TaskToHourPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={taskToHourPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<TaskToHourShowcase />}
      title={copy.title}
    >
      <TaskToHourExamples />
    </ComponentPage>
  )
}
