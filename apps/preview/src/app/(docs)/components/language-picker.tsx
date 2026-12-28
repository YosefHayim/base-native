import copy from '@/copy/language-picker.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { LanguagePickerPage } from '@/pages/language-picker-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Language picker',
    '/components/language-picker',
    copy.description,
  )
}

export default function LanguagePickerRoute() {
  return <LanguagePickerPage />
}
