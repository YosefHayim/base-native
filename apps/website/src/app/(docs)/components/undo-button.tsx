// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { UndoButtonExamples } from '@/components/buttons/undo-button/examples'
import { undoButtonPlayground } from '@/components/buttons/undo-button/playground'
import { UndoButtonShowcase } from '@/components/buttons/undo-button/showcase'
import copy from '@/components/buttons/undo-button/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
