import copy from '@/copy/emoji-picker.json'
import { ComponentPage } from '@/docs/component-page'
import { writeControlMetadata } from '@/docs/page-metadata'
import { emojiPickerPlayground } from '@/docs/playgrounds/emoji-picker'
import { EmojiPickerExamples } from '@/pages/emoji-picker-examples'
import { EmojiPickerShowcase } from '@/pages/emoji-picker-showcase'

export function generateMetadata() {
  return writeControlMetadata(
    copy.title,
    '/components/emoji-picker',
    copy.description,
  )
}

export default function EmojiPickerPage() {
  return (
    <ComponentPage
      description={copy.description}
      playground={emojiPickerPlayground}
      reference={{
        apiRows: copy.api,
        codeSample: copy.codeSample,
        installCommand: copy.installCommand,
        manualImport: copy.manualImport,
      }}
      showcase={<EmojiPickerShowcase />}
      title={copy.title}
    >
      <EmojiPickerExamples />
    </ComponentPage>
  )
}
