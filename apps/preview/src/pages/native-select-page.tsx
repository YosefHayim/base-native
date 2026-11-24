import { ComponentPage } from '@/docs/component-page'
import copy from '@/copy/native-select.json'
import { NativeSelectPreview } from '@/pages/native-select-preview'

export function NativeSelectPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/native-select"
      title={copy.title}
    >
      <NativeSelectPreview />
    </ComponentPage>
  )
}
