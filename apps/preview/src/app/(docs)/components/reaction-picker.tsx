import { writeControlMetadata } from '@/docs/page-metadata'
import { ReactionPickerPage } from '@/pages/reaction-picker-page'

export function generateMetadata() {
  return writeControlMetadata('Reaction picker', '/components/reaction-picker')
}

export default function ReactionPickerRoute() {
  return <ReactionPickerPage />
}
