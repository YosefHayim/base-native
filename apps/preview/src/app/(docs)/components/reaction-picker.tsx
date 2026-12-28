import copy from '@/copy/reaction-picker.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { ReactionPickerPage } from '@/pages/reaction-picker-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Reaction picker',
    '/components/reaction-picker',
    copy.description,
  )
}

export default function ReactionPickerRoute() {
  return <ReactionPickerPage />
}
