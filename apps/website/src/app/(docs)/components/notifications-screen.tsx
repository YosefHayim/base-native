import { NotificationsScreenExamples } from '@/components/screens/notifications-screen/examples'
import { notificationsScreenPlayground } from '@/components/screens/notifications-screen/playground'
import copy from '@/components/screens/notifications-screen/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { describeWords } from '@/docs/component-page/screen-words'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { SettingsPhone } from '@/docs/stages/settings-phone'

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
