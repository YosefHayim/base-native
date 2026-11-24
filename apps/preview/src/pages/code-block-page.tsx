import { ComponentPage } from '@/docs/component-page'
import { CodeBlockPreview } from '@/pages/code-block-preview'

import copy from '@/copy/code-block.json'

export function CodeBlockPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/code-block"
      title={copy.title}
    >
      <CodeBlockPreview />
    </ComponentPage>
  )
}
