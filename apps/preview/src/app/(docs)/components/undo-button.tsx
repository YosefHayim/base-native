// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/undo-button.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { undoButtonPlayground } from '@/docs/playgrounds/buttons/undo-button'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { UndoButtonExamples } from '@/examples/buttons/undo-button-examples'
import { UndoButtonShowcase } from '@/examples/buttons/undo-button-showcase'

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
