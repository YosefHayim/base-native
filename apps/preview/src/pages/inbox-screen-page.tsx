import copy from '@/copy/inbox-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { InboxExample } from '@/docs/inbox-example'
import { inboxScreenPlayground } from '@/docs/playgrounds/inbox-screen'
import { ScreenPhone } from '@/docs/screen-phone'
import { describeWords } from '@/docs/screen-words'

import { InboxScreenPreview } from './inbox-screen-preview'

export function InboxScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={inboxScreenPlayground}
      previewPath="/preview/inbox-screen"
      reference={{
        apiRows: [...copy.api, ...describeWords('InboxWords', copy.words)],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={
        <ScreenPhone hint={copy.hint}>
          <InboxExample />
        </ScreenPhone>
      }
      title={copy.title}
    >
      <InboxScreenPreview />
    </ComponentPage>
  )
}
