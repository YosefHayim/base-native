// Written by `pnpm --filter website facts`. Take this line out to change the page by hand.
import { ReactionPickerExamples } from '@/components/chat/reaction-picker/examples'
import { reactionPickerPlayground } from '@/components/chat/reaction-picker/playground'
import { ReactionPickerShowcase } from '@/components/chat/reaction-picker/showcase'
import copy from '@/components/chat/reaction-picker/words.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { writeControlMetadata } from '@/docs/shell/page-metadata'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/reaction-picker',
    copy.description,
  )
}

export default function ReactionPickerPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={reactionPickerPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<ReactionPickerShowcase />}
      title={copy.title}
    >
      <ReactionPickerExamples />
    </ComponentPage>
  )
}
