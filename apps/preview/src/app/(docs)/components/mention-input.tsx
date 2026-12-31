// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/mention-input.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { mentionInputPlayground } from '@/docs/playgrounds/chat/mention-input'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { MentionInputExamples } from '@/examples/chat/mention-input-examples'
import { MentionInputShowcase } from '@/examples/chat/mention-input-showcase'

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
