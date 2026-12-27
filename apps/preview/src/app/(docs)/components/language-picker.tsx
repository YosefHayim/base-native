import { writeControlMetadata } from '@/docs/page-metadata'
import { LanguagePickerPage } from '@/pages/language-picker-page'

export function generateMetadata() {
  return writeControlMetadata('Language picker', '/components/language-picker')
}

export default function LanguagePickerRoute() {
  return <LanguagePickerPage />
}
