// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { MentionInputExamples } from '@/components/chat/mention-input/examples'
import { mentionInputPlayground } from '@/components/chat/mention-input/playground'
import { MentionInputShowcase } from '@/components/chat/mention-input/showcase'
import copy from '@/components/chat/mention-input/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/mention-input',
    copy.description,
  )
}

export default function MentionInputPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={mentionInputPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<MentionInputShowcase />}
      title={copy.title}
    >
      <MentionInputExamples />
    </ComponentPage>
  )
}
