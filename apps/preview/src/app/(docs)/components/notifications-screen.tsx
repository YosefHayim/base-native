import copy from '@/copy/notifications-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { notificationsScreenPlayground } from '@/docs/playgrounds/notifications-screen'
import { describeWords } from '@/docs/screen-words'
import { SettingsPhone } from '@/docs/settings-phone'
import { NotificationsScreenExamples } from '@/pages/notifications-screen-examples'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/notifications-screen',
    copy.description,
  )
}

export default function NotificationsScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={notificationsScreenPlayground}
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
      <NotificationsScreenExamples />
    </ComponentPage>
  )
}
