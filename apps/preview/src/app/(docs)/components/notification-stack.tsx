// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/notification-stack.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { notificationStackPlayground } from '@/docs/playgrounds/feedback/notification-stack'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { NotificationStackExamples } from '@/examples/feedback/notification-stack-examples'
import { NotificationStackShowcase } from '@/examples/feedback/notification-stack-showcase'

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
