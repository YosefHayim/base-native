import copy from '@/copy/reaction-picker.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { reactionPickerPlayground } from '@/docs/playgrounds/reaction-picker'
import { ReactionPickerPreview } from '@/pages/reaction-picker-preview'
import { ReactionPickerShowcase } from '@/pages/reaction-picker-showcase'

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
      <ReactionPickerPreview />
    </ComponentPage>
  )
}
