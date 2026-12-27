import copy from '@/copy/notification-stack.json'
import { ComponentPage } from '@/docs/component-page'
import { NotificationStackPreview } from '@/pages/notification-stack-preview'
import { NotificationStackShowcase } from '@/pages/notification-stack-showcase'

export function NotificationStackPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/notification-stack"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<NotificationStackShowcase />}
      title={copy.title}
    >
      <NotificationStackPreview />
    </ComponentPage>
  )
}
