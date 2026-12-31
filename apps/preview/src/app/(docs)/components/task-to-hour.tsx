// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/task-to-hour.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { taskToHourPlayground } from '@/docs/playgrounds/dates-and-times/task-to-hour'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { TaskToHourExamples } from '@/examples/dates-and-times/task-to-hour-examples'
import { TaskToHourShowcase } from '@/examples/dates-and-times/task-to-hour-showcase'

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
