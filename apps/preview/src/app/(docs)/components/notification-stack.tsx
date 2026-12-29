import copy from '@/copy/notification-stack.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { notificationStackPlayground } from '@/docs/playgrounds/notification-stack'
import { NotificationStackPreview } from '@/pages/notification-stack-preview'
import { NotificationStackShowcase } from '@/pages/notification-stack-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/notification-stack',
    copy.description,
  )
}

export default function NotificationStackPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={notificationStackPlayground}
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
