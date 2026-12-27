import { writeControlMetadata } from '@/docs/page-metadata'
import { KeyboardFormPage } from '@/pages/keyboard-form-page'

export function generateMetadata() {
  return writeControlMetadata('Keyboard form')
}

export default function KeyboardFormRoute() {
  return <KeyboardFormPage />
}
