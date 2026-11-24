import copy from '@/copy/command.json'
import { ComponentPage } from '@/docs/component-page'
import { CommandPreview } from '@/pages/command-preview'

export function CommandPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/command"
      title={copy.title}
    >
      <CommandPreview />
    </ComponentPage>
  )
}
