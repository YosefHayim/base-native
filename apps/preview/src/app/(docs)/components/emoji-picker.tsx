import copy from '@/copy/emoji-picker.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { EmojiPickerPage } from '@/pages/emoji-picker-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Emoji picker',
    '/components/emoji-picker',
    copy.description,
  )
}

export default function EmojiPickerRoute() {
  return <EmojiPickerPage />
}
