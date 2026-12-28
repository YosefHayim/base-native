import copy from '@/copy/keyboard-form.json'
import { ComponentPage } from '@/docs/component-page'
import { keyboardFormPlayground } from '@/docs/playgrounds/keyboard-form'
import { KeyboardFormPreview } from '@/pages/keyboard-form-preview'
import { KeyboardFormShowcase } from '@/pages/keyboard-form-showcase'

export function KeyboardFormPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={keyboardFormPlayground}
      previewPath="/preview/keyboard-form"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<KeyboardFormShowcase />}
      title={copy.title}
    >
      <KeyboardFormPreview />
    </ComponentPage>
  )
}
