import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { TextFieldPreview } from '@/pages/text-field-preview'

export function TextFieldPage() {
  return (
    <ComponentPage
      description={en.textFieldDescription}
      previewPath="/preview/text-field"
      title={en.textFieldTitle}
    >
      <TextFieldPreview />
    </ComponentPage>
  )
}
