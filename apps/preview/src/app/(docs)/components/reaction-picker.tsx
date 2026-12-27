import { writeControlMetadata } from '@/docs/page-metadata'
import { ReactionPickerPage } from '@/pages/reaction-picker-page'

export function generateMetadata() {
  return writeControlMetadata('Reaction picker')
}

export default function ReactionPickerRoute() {
  return <ReactionPickerPage />
}
