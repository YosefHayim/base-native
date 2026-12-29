import copy from '@/copy/mention-input.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { mentionInputPlayground } from '@/docs/playgrounds/mention-input'
import { MentionInputExamples } from '@/pages/mention-input-examples'
import { MentionInputShowcase } from '@/pages/mention-input-showcase'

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
