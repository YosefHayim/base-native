import copy from '@/copy/flag.json'
import { ComponentPage } from '@/docs/component-page'
import { FlagPreview } from '@/pages/flag-preview'

export function FlagPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/flag"
      title={copy.title}
    >
      <FlagPreview />
    </ComponentPage>
  )
}
