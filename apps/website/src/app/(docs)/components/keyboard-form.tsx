// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { KeyboardFormExamples } from '@/components/fields/keyboard-form/examples'
import { keyboardFormPlayground } from '@/components/fields/keyboard-form/playground'
import { KeyboardFormShowcase } from '@/components/fields/keyboard-form/showcase'
import copy from '@/components/fields/keyboard-form/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/keyboard-form',
    copy.description,
  )
}

export default function KeyboardFormPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={keyboardFormPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<KeyboardFormShowcase />}
      title={copy.title}
    >
      <KeyboardFormExamples />
    </ComponentPage>
  )
}
