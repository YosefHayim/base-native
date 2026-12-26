import { writeControlMetadata } from '@/docs/page-metadata'
import { InputGroupPage } from '@/pages/input-group-page'

export function generateMetadata() {
  return writeControlMetadata('Input group')
}

export default function InputGroupRoute() {
  return <InputGroupPage />
}
