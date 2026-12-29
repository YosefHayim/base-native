import copy from '@/copy/undo-button.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { undoButtonPlayground } from '@/docs/playgrounds/undo-button'
import { UndoButtonExamples } from '@/pages/undo-button-examples'
import { UndoButtonShowcase } from '@/pages/undo-button-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/undo-button',
    copy.description,
  )
}

export default function UndoButtonPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={undoButtonPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<UndoButtonShowcase />}
      title={copy.title}
    >
      <UndoButtonExamples />
    </ComponentPage>
  )
}
