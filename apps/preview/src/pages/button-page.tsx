import { ComponentPage } from '@/docs/component-page'
import en from '@/en.json'
import { ButtonPreview } from '@/pages/button-preview'

export function ButtonPage() {
  return (
    <ComponentPage
      description={en.buttonDescription}
      previewPath="/preview/button"
      title={en.buttonTitle}
    >
      <ButtonPreview />
    </ComponentPage>
  )
}
