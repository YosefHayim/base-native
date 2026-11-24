import copy from '@/copy/dashboard-02.json'
import { ComponentPage } from '@/docs/component-page'
import { HeaderDashboardsPreview } from '@/pages/dashboard-02-preview'

export function HeaderDashboardsPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/dashboard-02"
      title={copy.title}
    >
      <HeaderDashboardsPreview />
    </ComponentPage>
  )
}
