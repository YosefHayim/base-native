import copy from '@/copy/keyboard-form.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { keyboardFormPlayground } from '@/docs/playgrounds/keyboard-form'
import { KeyboardFormExamples } from '@/pages/keyboard-form-examples'
import { KeyboardFormShowcase } from '@/pages/keyboard-form-showcase'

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
