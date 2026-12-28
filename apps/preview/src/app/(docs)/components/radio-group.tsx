import copy from '@/copy/radio-group.json'
import { writeControlMetadata } from '@/docs/page-metadata'
import { RadioGroupPage } from '@/pages/radio-group-page'

export function generateMetadata() {
  return writeControlMetadata(
    'Radio group',
    '/components/radio-group',
    copy.description,
  )
}

export default function RadioGroupRoute() {
  return <RadioGroupPage />
}
