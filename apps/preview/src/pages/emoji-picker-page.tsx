import copy from '@/copy/emoji-picker.json'
import { ComponentPage } from '@/docs/component-page'
import { emojiPickerPlayground } from '@/docs/playgrounds/emoji-picker'
import { EmojiPickerPreview } from '@/pages/emoji-picker-preview'
import { EmojiPickerShowcase } from '@/pages/emoji-picker-showcase'

export function EmojiPickerPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={emojiPickerPlayground}
      previewPath="/preview/emoji-picker"
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<EmojiPickerShowcase />}
      title={copy.title}
    >
      <EmojiPickerPreview />
    </ComponentPage>
  )
}
