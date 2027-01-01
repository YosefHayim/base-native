// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { NotificationStackExamples } from '@/components/feedback/notification-stack/examples'
import { notificationStackPlayground } from '@/components/feedback/notification-stack/playground'
import { NotificationStackShowcase } from '@/components/feedback/notification-stack/showcase'
import copy from '@/components/feedback/notification-stack/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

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
      <NotificationStackExamples />
    </ComponentPage>
  )
}
