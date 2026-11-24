import copy from '@/copy/radio-group.json'
import { ComponentPage } from '@/docs/component-page'
import { RadioGroupPreview } from '@/pages/radio-group-preview'

export function RadioGroupPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/radio-group"
      title={copy.title}
    >
      <RadioGroupPreview />
    </ComponentPage>
  )
}
