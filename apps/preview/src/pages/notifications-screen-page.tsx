import copy from '@/copy/notifications-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { notificationsScreenPlayground } from '@/docs/playgrounds/notifications-screen'
import { describeWords } from '@/docs/screen-words'
import { SettingsPhone } from '@/docs/settings-phone'
import { NotificationsScreenPreview } from '@/pages/notifications-screen-preview'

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
      showcase={<SettingsPhone startsAt="notifications" />}
      title={copy.title}
    >
      <NotificationsScreenPreview />
    </ComponentPage>
  )
}
