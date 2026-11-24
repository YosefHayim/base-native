import copy from '@/copy/dashboard-01.json'
import { ComponentPage } from '@/docs/component-page'
import { DashboardPreview } from '@/pages/dashboard-01-preview'

export function DashboardPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/dashboard-01"
      title={copy.title}
    >
      <DashboardPreview />
    </ComponentPage>
  )
}
