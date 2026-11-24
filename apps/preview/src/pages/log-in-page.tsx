import copy from '@/copy/log-in.json'
import { ComponentPage } from '@/docs/component-page'
import { LogInPreview } from '@/pages/log-in-preview'

export function LogInPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/log-in"
      title={copy.title}
    >
      <LogInPreview />
    </ComponentPage>
  )
}
