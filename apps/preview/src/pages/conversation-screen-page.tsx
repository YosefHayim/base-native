import copy from '@/copy/conversation-screen.json'
import { ComponentPage } from '@/docs/component-page'
import { ConversationExample } from '@/docs/conversation-example'
import { ScreenPhone } from '@/docs/screen-phone'
import { describeWords } from '@/docs/screen-words'

import { ConversationScreenPreview } from './conversation-screen-preview'

export function ConversationScreenPage() {
  return (
    <ComponentPage
      description={copy.description}
      previewPath="/preview/conversation-screen"
      reference={{
        apiRows: [
          ...copy.api,
          ...describeWords('ConversationWords', copy.words),
        ],
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={
        <ScreenPhone hint={copy.hint}>
          <ConversationExample />
        </ScreenPhone>
      }
      title={copy.title}
    >
      <ConversationScreenPreview />
    </ComponentPage>
  )
}
