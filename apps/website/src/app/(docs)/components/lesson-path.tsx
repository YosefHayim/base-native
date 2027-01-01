// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { LessonPathExamples } from '@/components/play/lesson-path/examples'
import { lessonPathPlayground } from '@/components/play/lesson-path/playground'
import { LessonPathShowcase } from '@/components/play/lesson-path/showcase'
import copy from '@/components/play/lesson-path/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
