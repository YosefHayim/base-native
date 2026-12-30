// Written by built-site/catalogue-files.mjs. Take this line out to change the page by hand.
import copy from '@/copy/reaction-picker.json'
import { ComponentPage } from '@/docs/component-page/component-page'
import { reactionPickerPlayground } from '@/docs/playgrounds/chat/reaction-picker'
import { writeControlMetadata } from '@/docs/shell/page-metadata'
import { ReactionPickerExamples } from '@/examples/chat/reaction-picker-examples'
import { ReactionPickerShowcase } from '@/examples/chat/reaction-picker-showcase'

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
