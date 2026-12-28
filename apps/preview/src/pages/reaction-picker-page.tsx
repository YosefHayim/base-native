import copy from '@/copy/reaction-picker.json'
import { ComponentPage } from '@/docs/component-page'
import { reactionPickerPlayground } from '@/docs/playgrounds/reaction-picker'
import { ReactionPickerPreview } from '@/pages/reaction-picker-preview'
import { ReactionPickerShowcase } from '@/pages/reaction-picker-showcase'

export function ReactionPickerPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={reactionPickerPlayground}
      previewPath="/preview/reaction-picker"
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
