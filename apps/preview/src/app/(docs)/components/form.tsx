import { writeControlMetadata } from '@/docs/page-metadata'
import { FormPage } from '@/pages/form-page'

export function generateMetadata() {
  return writeControlMetadata('Form', '/components/form')
}

export default function FormRoute() {
  return <FormPage />
}
