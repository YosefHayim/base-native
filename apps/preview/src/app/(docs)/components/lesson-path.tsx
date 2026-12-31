// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/lesson-path.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { lessonPathPlayground } from '@/docs/playgrounds/play/lesson-path'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { LessonPathExamples } from '@/examples/play/lesson-path-examples'
import { LessonPathShowcase } from '@/examples/play/lesson-path-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/lesson-path',
    copy.description,
  )
}

export default function LessonPathPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={lessonPathPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<LessonPathShowcase />}
      title={copy.title}
    >
      <LessonPathExamples />
    </ComponentPage>
  )
}
