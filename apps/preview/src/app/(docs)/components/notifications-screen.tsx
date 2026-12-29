import copy from '@/copy/notifications-screen.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { describeWords } from '@/docs/component-page/screen-words'
import { notificationsScreenPlayground } from '@/docs/playgrounds/screens/notifications-screen'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { SettingsPhone } from '@/docs/stages/settings-phone'
import { NotificationsScreenExamples } from '@/examples/screens/notifications-screen-examples'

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
