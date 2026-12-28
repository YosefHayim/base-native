import { writeControlMetadata } from '@/docs/page-metadata'
import en from '@/en.json'
import { ButtonPage } from '@/pages/button-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Button',
    '/components/button',
    en.buttonDescription,
  )
}

export default function ButtonRoute() {
  return <ButtonPage />
}
