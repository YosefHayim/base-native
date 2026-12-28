import copy from '@/copy/lesson-path.json'
import { ComponentPage } from '@/docs/component-page'
import { lessonPathPlayground } from '@/docs/playgrounds/lesson-path'
import { LessonPathPreview } from '@/pages/lesson-path-preview'
import { LessonPathShowcase } from '@/pages/lesson-path-showcase'

export function LessonPathPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={lessonPathPlayground}
      previewPath="/preview/lesson-path"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<LessonPathShowcase />}
      title={copy.title}
    >
      <LessonPathPreview />
    </ComponentPage>
  )
}
