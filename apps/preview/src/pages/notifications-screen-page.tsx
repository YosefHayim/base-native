import copy from '@/copy/notifications-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { notificationsScreenPlayground } from '@/docs/playgrounds/notifications-screen'
import { describeWords } from '@/docs/screen-words'
import { NotificationsScreenPreview } from '@/pages/notifications-screen-preview'
import { NotificationsScreenShowcase } from '@/pages/notifications-screen-showcase'

export function NotificationsScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={notificationsScreenPlayground}
      previewPath="/preview/notifications-screen"
      reference={{
        apiRows: [
          ...copy.api,
          ...describeWords('NotificationsWords', copy.words),
        ],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<NotificationsScreenShowcase />}
      title={copy.title}
    >
      <NotificationsScreenPreview />
    </ComponentPage>
  )
}
