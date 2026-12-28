import copy from '@/copy/keyboard-form.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { KeyboardFormPage } from '@/pages/keyboard-form-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Keyboard form',
    '/components/keyboard-form',
    copy.description,
  )
}

export default function KeyboardFormRoute() {
  return <KeyboardFormPage />
}
