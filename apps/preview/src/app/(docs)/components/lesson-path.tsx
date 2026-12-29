import copy from '@/copy/lesson-path.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { lessonPathPlayground } from '@/docs/playgrounds/lesson-path'
import { LessonPathExamples } from '@/pages/lesson-path-examples'
import { LessonPathShowcase } from '@/pages/lesson-path-showcase'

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
