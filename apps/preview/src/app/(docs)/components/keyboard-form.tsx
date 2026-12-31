// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/keyboard-form.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { keyboardFormPlayground } from '@/docs/playgrounds/fields/keyboard-form'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { KeyboardFormExamples } from '@/examples/fields/keyboard-form-examples'
import { KeyboardFormShowcase } from '@/examples/fields/keyboard-form-showcase'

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
